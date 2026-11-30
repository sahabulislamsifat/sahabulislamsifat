import assert from "node:assert/strict";
import test from "node:test";
import {
  parseInlineTokens,
  parseMarkdownBlocks,
  sanitizeMarkdownHref,
} from "@/lib/markdown";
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
import { trackPageViewSchema } from "@/lib/validations";
import { VERIFIED_EXPERIENCES } from "@/lib/verified-baseline";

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

test("public pages data resolves all 5 verified slugs, conditional URLs, verified dates, and 404 misses", async () => {
  const expectedSlugs = [
    "fly-with-safety",
    "anticyber",
    "desitudio",
    "solobids",
    "real-estate-bidding-saas",
  ];
  const slugs = await getProjectStaticSlugs();
  assert.deepEqual(slugs, expectedSlugs);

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
  assert.equal(b2b.nextProject, null);

  const missing = await getProjectDetailBySlug("nonexistent-project-slug");
  assert.equal(missing, null);

  assert.deepEqual(
    VERIFIED_EXPERIENCES.map((e) => e.periodLabel),
    ["Aug 2025 – Present", "Jun 2025 – Present", "Dec 2015 – Present"]
  );
});
