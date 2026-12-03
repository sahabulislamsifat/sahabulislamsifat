import assert from "node:assert/strict";
import test from "node:test";
import {
  parseInlineTokens,
  parseMarkdownBlocks,
  sanitizeMarkdownHref,
  sanitizeMarkdownImageSrc,
} from "@/lib/markdown";
import { isSafeImageUrl } from "@/lib/image-url";
import { resolveProjectVisualUrl } from "@/lib/project-visuals";
import { getProjectStatusLabel } from "@/lib/project-meta";
import {
  fetchGitHubSnapshotFromApi,
  GITHUB_RETRY_DELAY_MS,
  GITHUB_TIMEOUT_MS,
  parseGitHubSnapshotPayload,
  resolveGitHubSnapshot,
} from "@/lib/github";
import { getMessages } from "@/lib/i18n/messages";
import { parseExternalVideoUrl } from "@/lib/video-showcase";
import {
  getProjectDetailBySlug,
  getProjectStaticSlugs,
} from "@/lib/public-pages-data";
import {
  createWindowRateLimiter,
  hashEphemeralIdentifier,
} from "@/lib/rate-limit";
import {
  detectTrackDevice,
  isBotUserAgent,
  normalizeReferrerHost,
  normalizeTrackPath,
} from "@/lib/telemetry";
import { fieldNoteSchema, projectSchema, trackPageViewSchema } from "@/lib/validations";
import {
  VERIFIED_EXPERIENCES,
  VERIFIED_PROJECTS,
} from "@/lib/verified-baseline";

test("trackPageViewSchema accepts public routes and rejects /admin, /api, queries, or strict extras", () => {
  const validPaths = [
    "/",
    "/work",
    "/work/fly-with-safety",
    "/story",
    "/resume",
    "/links",
    "/now",
  ];

  for (const path of validPaths) {
    const res = trackPageViewSchema.safeParse({
      path,
      referrer: "https://github.com/sahabulislamsifat?tab=stars",
      device: "desktop",
    });
    assert.equal(res.success, true, `Expected ${path} to pass validation`);
  }

  for (const blockedPath of [
    "/admin",
    "/admin/login",
    "/admin/projects",
    "/api/track",
    "/_next/static/chunk.js",
    "//evil.com",
    "https://example.com",
    "/work?category=FULL_STACK",
    "/story#chapter-2",
  ]) {
    const res = trackPageViewSchema.safeParse({
      path: blockedPath,
      device: "mobile",
    });
    assert.equal(res.success, false, `Expected ${blockedPath} to fail`);
  }

  const unexpectedField = trackPageViewSchema.safeParse({
    path: "/work",
    ip: "203.0.113.1",
  });
  assert.equal(unexpectedField.success, false);
});

test("telemetry helpers strip referrer queries/paths, reject admin paths, and classify bots/devices", () => {
  assert.equal(normalizeTrackPath("/work/"), "/work");
  assert.equal(normalizeTrackPath("/"), "/");
  assert.equal(normalizeTrackPath("/admin/seo"), null);
  assert.equal(normalizeTrackPath("/api/admin/publish"), null);
  assert.equal(normalizeTrackPath("/work/../admin"), null);

  assert.equal(
    normalizeReferrerHost(
      "https://user:secret@www.linkedin.com:443/feed/?trk=12345&email=a@b.com#section"
    ),
    "www.linkedin.com"
  );
  assert.equal(
    normalizeReferrerHost(
      "https://sahabulislamsifat.me/work?x=1",
      "sahabulislamsifat.me"
    ),
    null
  );
  assert.equal(
    normalizeReferrerHost(
      "https://sahabulislamsifat.vercel.app/work?x=1",
      "sahabulislamsifat.vercel.app"
    ),
    null
  );
  assert.equal(normalizeReferrerHost("javascript:alert(1)"), null);
  assert.equal(normalizeReferrerHost("   "), null);

  assert.equal(isBotUserAgent("Googlebot/2.1"), true);
  assert.equal(isBotUserAgent("Bingbot/2.0"), true);
  assert.equal(isBotUserAgent("AhrefsBot/7.0"), true);
  assert.equal(isBotUserAgent("curl/8.5.0"), true);
  assert.equal(isBotUserAgent("GPTBot/1.0"), true);
  assert.equal(
    isBotUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
    ),
    false
  );

  assert.equal(detectTrackDevice(375), "mobile");
  assert.equal(detectTrackDevice(1440), "desktop");
});

test("ephemeral identifier hashing and window rate limiter do not retain raw inputs", () => {
  const rawIp = "198.51.100.42";
  const digest = hashEphemeralIdentifier(rawIp);
  assert.notEqual(digest, rawIp);
  assert.equal(digest.includes("198.51"), false);
  assert.equal(digest.length, 24);

  const allow = createWindowRateLimiter({ windowMs: 1000, maxRequests: 2 });
  assert.equal(allow(digest, 100), true);
  assert.equal(allow(digest, 200), true);
  assert.equal(allow(digest, 300), false);
  assert.equal(allow(digest, 1200), true);
});

test("markdown parser supports blocks cleanly and blocks dangerous links or HTML injection", () => {
  assert.equal(sanitizeMarkdownHref("https://flywithsafety.com"), "https://flywithsafety.com/");
  assert.equal(sanitizeMarkdownHref("http://localhost:3000/work"), "http://localhost:3000/work");
  assert.equal(sanitizeMarkdownHref("/story"), "/story");
  assert.equal(sanitizeMarkdownHref("//evil.com"), null);
  assert.equal(sanitizeMarkdownHref("javascript:alert(1)"), null);
  assert.equal(sanitizeMarkdownHref("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitizeMarkdownHref("mailto:sahabulislamsifat@gmail.com"), null);

  const tokens = parseInlineTokens(
    "**Role:** [Work](/work) and [Bad](javascript:alert(1)) plus `Next.js` and <script>x</script>"
  );
  assert.equal(tokens[0]?.type, "strong");
  assert.equal(tokens[2]?.type, "link");
  assert.equal(
    tokens.some((t) => t.type === "link" && t.href.startsWith("javascript:")),
    false
  );
  assert.equal(
    tokens.some((t) => t.type === "text" && t.text.includes("<script>x</script>")),
    true
  );

  const blocks = parseMarkdownBlocks(
    "## Overview\nParagraph line.\n\n- **One**\n- Two\n\n> Quoted insight"
  );
  assert.deepEqual(
    blocks.map((b) => b.type),
    ["heading", "paragraph", "unordered-list", "blockquote"]
  );
});

test("image URL validation and project visual resolution preserve safe cover priority", () => {
  assert.equal(isSafeImageUrl("https://cdn.example.test/project.webp"), true);
  assert.equal(isSafeImageUrl("/images/projects/portfolio.png"), true);
  assert.equal(isSafeImageUrl("javascript:alert(1)"), false);
  assert.equal(isSafeImageUrl("data:image/png;base64,AAAA"), false);
  assert.equal(isSafeImageUrl("//cdn.example.test/project.webp"), false);
  assert.equal(isSafeImageUrl("/images/../private.png"), false);
  assert.equal(projectSchema.shape.coverImageUrl.safeParse("https://cdn.example.test/cover.png").success, true);
  assert.equal(projectSchema.shape.coverImageUrl.safeParse("data:image/png;base64,AAAA").success, false);
  assert.equal(projectSchema.shape.galleryUrls.safeParse(["/images/projects/cover.png"]).success, true);
  assert.equal(fieldNoteSchema.shape.coverImageUrl.safeParse("javascript:alert(1)").success, false);

  assert.equal(
    resolveProjectVisualUrl(
      "audit-pass-4-missing-local-asset",
      "https://cdn.example.test/explicit-cover.png",
      "https://cdn.example.test/legacy-media.png"
    ),
    "https://cdn.example.test/explicit-cover.png"
  );
  assert.equal(
    resolveProjectVisualUrl(
      "audit-pass-4-missing-local-asset",
      "javascript:alert(1)",
      "https://cdn.example.test/legacy-media.png"
    ),
    "https://cdn.example.test/legacy-media.png"
  );
});

test("Markdown images allow safe sources and reject executable or protocol-relative sources", () => {
  assert.equal(sanitizeMarkdownImageSrc("https://cdn.example.test/note.png"), "https://cdn.example.test/note.png");
  assert.equal(sanitizeMarkdownImageSrc("/images/notes/note.png"), "/images/notes/note.png");
  assert.equal(sanitizeMarkdownImageSrc("javascript:alert(1)"), null);
  assert.equal(sanitizeMarkdownImageSrc("data:image/png;base64,AAAA"), null);
  assert.equal(sanitizeMarkdownImageSrc("//evil.test/image.png"), null);
  assert.equal(sanitizeMarkdownImageSrc("/%2e%2e/private.png"), null);

  const tokens = parseInlineTokens("![safe](/images/notes/safe.png) ![unsafe](javascript:alert(1))");
  assert.equal(tokens.some((token) => token.type === "image" && token.src === "/images/notes/safe.png"), true);
  assert.equal(tokens.some((token) => token.type === "image" && token.src.startsWith("javascript:")), false);
});

test("video embed helper and admin heading copy stay constrained and localized", () => {
  assert.deepEqual(parseExternalVideoUrl("https://youtu.be/abc123XYZ_0"), {
    provider: "youtube",
    embedUrl: "https://www.youtube-nocookie.com/embed/abc123XYZ_0",
  });
  assert.equal(parseExternalVideoUrl("http://youtu.be/abc123XYZ_0"), null);

  const en = getMessages("en").admin;
  const bn = getMessages("bn").admin;
  assert.equal(en.workspace, "Control Plane");
  assert.equal(bn.workspace, "কন্ট্রোল প্ল্যান");
  assert.equal(en.overview.title, "Command Overview");
  assert.equal(bn.overview.title, "কমান্ড ওভারভিউ");
});

test("GitHub requests retry transient failures once with the bounded public API contract", async () => {
  assert.equal(GITHUB_TIMEOUT_MS, 15_000);
  assert.equal(GITHUB_RETRY_DELAY_MS, 600);
  let calls = 0;
  const waits: number[] = [];
  const snapshot = await fetchGitHubSnapshotFromApi({
    fetcher: async (input, init) => {
      calls += 1;
      const headers = new Headers(init?.headers);
      assert.equal(headers.get("Accept"), "application/vnd.github+json");
      assert.equal(headers.get("User-Agent"), "sahabulislamsifat-portfolio");
      assert.equal(headers.get("X-GitHub-Api-Version"), "2022-11-28");
      assert.ok(init?.signal instanceof AbortSignal);
      if (calls === 1) return new Response("temporary failure", { status: 503 });

      const url = new URL(String(input));
      if (url.pathname === "/users/sahabulislamsifat") {
        return Response.json({
          login: "sahabulislamsifat",
          html_url: "https://github.com/sahabulislamsifat",
          public_repos: 0,
          followers: 0,
          following: 0,
        });
      }
      return Response.json([]);
    },
    wait: async (milliseconds) => {
      waits.push(milliseconds);
    },
  });

  assert.equal(snapshot.ok, true);
  assert.deepEqual(waits, [600]);
  assert.equal(calls, 4);
});

test("GitHub uses the last persisted public snapshot after a live timeout", async () => {
  const savedAt = "2026-12-01T10:00:00.000Z";
  const saved = parseGitHubSnapshotPayload({
    userJson: {
      login: "sahabulislamsifat",
      html_url: "https://github.com/sahabulislamsifat",
      public_repos: 2,
      followers: 3,
      following: 4,
    },
    reposJson: [],
    eventsJson: [],
    fetchedAt: savedAt,
  });
  const fallback = await resolveGitHubSnapshot({
    fetchLive: async () => ({ ok: false, reason: "timeout" }),
    readStored: async () => ({ snapshot: saved, lastSyncedAt: savedAt }),
  });

  assert.equal(fallback.status, "cached_fallback");
  assert.equal(fallback.lastSyncedAt, savedAt);
  assert.equal(fallback.fallbackReason, "timeout");
});

test("public pages data resolves all 10 verified slugs, strict 5 featured split, conditional URLs, verified dates, and 404 misses", async () => {
  const expectedSlugs = [
    "fly-with-safety",
    "anticyber",
    "desitudio",
    "solobids",
    "real-estate-bidding-saas",
    "study-management-system",
    "echo-blogs",
    "game-review-application",
    "discount-pro-coupons",
    "gadget-store",
  ];
  const slugs = await getProjectStaticSlugs();
  assert.deepEqual(slugs, expectedSlugs);
  assert.equal(new Set(slugs).size, 10);
  assert.equal(VERIFIED_PROJECTS.filter((p) => p.featured).length, 5);
  assert.equal(VERIFIED_PROJECTS.filter((p) => !p.featured).length, 5);

  const fws = await getProjectDetailBySlug("fly-with-safety");
  assert.ok(fws);
  assert.equal(fws.project.liveUrl, "https://flywithsafety.com");
  assert.equal(fws.project.repoUrl, null);
  assert.equal(fws.previousProject, null);
  assert.equal(fws.nextProject?.slug, "anticyber");

  const b2b = await getProjectDetailBySlug("real-estate-bidding-saas");
  assert.ok(b2b);
  assert.equal(b2b.project.liveUrl, null);
  assert.equal(b2b.project.repoUrl, null);
  assert.equal(b2b.previousProject?.slug, "solobids");
  assert.equal(b2b.nextProject?.slug, "study-management-system");

  const lastArchive = await getProjectDetailBySlug("gadget-store");
  assert.ok(lastArchive);
  assert.equal(lastArchive.project.liveUrl, "https://gadget-store-by.netlify.app/");
  assert.equal(lastArchive.project.repoUrl, null);
  assert.equal(lastArchive.nextProject, null);

  const missing = await getProjectDetailBySlug("nonexistent-project-slug");
  assert.equal(missing, null);

  assert.deepEqual(
    VERIFIED_EXPERIENCES.map((e) => e.periodLabel),
    [
      "Aug 2025 – Present",
      "Jun 2025 – Present",
      "2024 – Present",
      "Dec 2015 – 2024",
    ]
  );
});

test("Pass D: verified baseline enforces productType, mobile showcase selection, 4-section case studies, and dynamic SiteConfig", async () => {
  const { VERIFIED_SITE_CONFIG } = await import("../src/lib/verified-baseline");
  const { getHomeData } = await import("../src/lib/home-data");

  const requiredSections = [
    "## Overview & Context",
    "## System Architecture",
    "## Security & Performance",
    "## Key Deliverables",
  ];

  for (const project of VERIFIED_PROJECTS) {
    assert.ok(
      project.productType.trim().length > 0,
      `Missing productType on ${project.slug}`
    );
    for (const heading of requiredSections) {
      assert.ok(
        project.caseStudyMd.includes(heading),
        `Missing "${heading}" in ${project.slug}`
      );
    }
  }

  const mobileSlugs = VERIFIED_PROJECTS.filter((p) => p.showInMobileShowcase).map(
    (p) => p.slug
  );
  assert.deepEqual(mobileSlugs, ["fly-with-safety", "anticyber"]);

  assert.equal(VERIFIED_SITE_CONFIG.identity.terminalHandle, "sifat");
  assert.equal(VERIFIED_SITE_CONFIG.hero.metrics.length, 3);
  assert.deepEqual(
    VERIFIED_EXPERIENCES.find((experience) => experience.id === "exp-office-operations")
      ?.layersTouched,
    []
  );
  assert.equal(VERIFIED_SITE_CONFIG.ventures.length, 3);
  assert.equal(VERIFIED_SITE_CONFIG.globalPresence.hubs.length, 3);

  const home = await getHomeData();
  assert.equal(home.projects.length, 5);
  assert.equal(home.totalPublishedProjects, 10);
  assert.deepEqual(
    home.mobileShowcaseProjects.map((p) => p.slug),
    ["fly-with-safety", "anticyber"]
  );
});

test("project status labels stay singular, bilingual, and separate from card actions", () => {
  assert.equal(getProjectStatusLabel(true, false), "● Live");
  assert.equal(getProjectStatusLabel(true, true), "● লাইভ");
  assert.equal(
    getProjectStatusLabel(false, false),
    "● Private Architecture"
  );
  assert.equal(
    getProjectStatusLabel(false, true),
    "● প্রাইভেট আর্কিটেকচার"
  );
});
