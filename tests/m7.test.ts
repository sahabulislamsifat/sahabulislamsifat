import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import adminRootLayoutMetadataModule, {
  metadata as adminMetadata,
} from "../src/app/admin/layout";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import nextConfig from "../next.config";
import {
  DEFAULT_CANONICAL_SITE_URL,
  buildPersonWebsiteJsonLd,
  buildFieldNoteJsonLd,
  buildProjectJsonLd,
  buildPublicPageMetadata,
  buildRobotsConfig,
  buildSitemapEntries,
  getCanonicalSiteUrl,
} from "../src/lib/seo";
import {
  parseSiteConfigPayload,
  siteConfigDraftSchema,
} from "../src/lib/validations";
import {
  VERIFIED_CAPABILITIES,
  VERIFIED_PROFILE_LINKS,
  VERIFIED_PROJECTS,
  VERIFIED_SITE_CONFIG,
  VERIFIED_SKILL_TRACKS,
} from "../src/lib/verified-baseline";
import { resolveInitialLocale } from "../src/lib/i18n/locale";
import { buildPublishedFieldNoteQuery } from "../src/lib/portfolio-data";
import {
  resolveFieldNotePublishedAt,
  serializeFieldNoteTimestamp,
  serializeNullableFieldNoteTimestamp,
} from "../src/lib/field-note-publication";
import {
  computeHostCpuPercent,
  computeNormalizedLoadPercent,
} from "../src/lib/admin-runtime-health";
import { BN_MESSAGES, EN_MESSAGES } from "../src/lib/i18n/messages";
import {
  hasVisibleCertificates,
  resolveCertificatePreviewMedia,
} from "../src/lib/certificates";

test("getCanonicalSiteUrl migrates legacy .web.app URLs to sahabulislamsifat.me and supports Vercel preview overrides", () => {
  const previousEnv = process.env.NEXT_PUBLIC_SITE_URL;

  try {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    assert.equal(DEFAULT_CANONICAL_SITE_URL, "https://sahabulislamsifat.me");
    assert.equal(getCanonicalSiteUrl(undefined), DEFAULT_CANONICAL_SITE_URL);
    assert.equal(
      getCanonicalSiteUrl("https://sahabulislamsifat.web.app"),
      DEFAULT_CANONICAL_SITE_URL
    );
    assert.equal(
      getCanonicalSiteUrl("https://sahabulislamsifat.me/"),
      "https://sahabulislamsifat.me"
    );

    process.env.NEXT_PUBLIC_SITE_URL = "https://sahabulislamsifat.vercel.app/";
    assert.equal(
      getCanonicalSiteUrl("https://sahabulislamsifat.me"),
      "https://sahabulislamsifat.vercel.app"
    );
  } finally {
    if (previousEnv === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previousEnv;
    }
  }
});

test("buildSitemapEntries and sitemap() include all public routes and project slugs while excluding admin/api", async () => {
  const entries = buildSitemapEntries(
    DEFAULT_CANONICAL_SITE_URL,
    VERIFIED_PROJECTS.map((project) => project.slug)
  );
  const urls = new Set(entries.map((entry) => entry.url));

  for (const expected of [
    DEFAULT_CANONICAL_SITE_URL,
    `${DEFAULT_CANONICAL_SITE_URL}/work`,
    `${DEFAULT_CANONICAL_SITE_URL}/story`,
    `${DEFAULT_CANONICAL_SITE_URL}/resume`,
    `${DEFAULT_CANONICAL_SITE_URL}/links`,
    `${DEFAULT_CANONICAL_SITE_URL}/notes`,
    `${DEFAULT_CANONICAL_SITE_URL}/now`,
  ]) {
    assert.equal(urls.has(expected), true, `Expected sitemap to contain ${expected}`);
  }

  for (const project of VERIFIED_PROJECTS) {
    assert.equal(
      urls.has(`${DEFAULT_CANONICAL_SITE_URL}/work/${project.slug}`),
      true,
      `Expected sitemap to contain /work/${project.slug}`
    );
  }

  for (const url of urls) {
    assert.equal(url.includes("/admin"), false);
    assert.equal(url.includes("/api"), false);
  }

  const resolved = await sitemap();
  assert.ok(resolved.length >= 11);
});

test("buildRobotsConfig and robots() disallow /admin and /api and link sitemap.xml", async () => {
  const config = buildRobotsConfig(DEFAULT_CANONICAL_SITE_URL);
  assert.equal(config.sitemap, `${DEFAULT_CANONICAL_SITE_URL}/sitemap.xml`);

  const resolved = await robots();
  const rules = Array.isArray(resolved.rules) ? resolved.rules : [resolved.rules];
  const disallowList = rules.flatMap((rule) =>
    Array.isArray(rule.disallow) ? rule.disallow : rule.disallow ? [rule.disallow] : []
  );

  assert.ok(disallowList.includes("/admin"));
  assert.ok(disallowList.includes("/admin/"));
  assert.ok(disallowList.includes("/api/"));
});

test("buildPersonWebsiteJsonLd emits linked Person + WebSite graph without contact PII", () => {
  const graph = buildPersonWebsiteJsonLd(
    VERIFIED_SITE_CONFIG,
    DEFAULT_CANONICAL_SITE_URL,
    [
      "https://github.com/sahabulislamsifat",
      "https://linkedin.com/in/sahabulislamsifat",
      "https://github.com/sahabulislamsifat",
      "javascript:alert(1)",
    ]
  );

  assert.equal(graph["@context"], "https://schema.org");
  assert.equal(graph["@graph"].length, 2);

  const serialized = JSON.stringify(graph);
  assert.equal(serialized.includes("javascript:"), false);
  assert.equal(serialized.includes(VERIFIED_SITE_CONFIG.contact.email), false);
  assert.equal(serialized.includes('"email"'), false);
  assert.equal(serialized.includes("telephone"), false);
  assert.equal(serialized.includes("streetAddress"), false);
  assert.equal(serialized.includes("Dhaka"), true);
  assert.equal(serialized.includes("BD"), true);
  assert.equal(serialized.includes(`${DEFAULT_CANONICAL_SITE_URL}/#person`), true);
});

test("parseSiteConfigPayload migrates legacy .web.app siteUrl while keeping custom domains", () => {
  const previousEnv = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    const legacyPayload = parseSiteConfigPayload({
      ...VERIFIED_SITE_CONFIG,
      seo: {
        ...VERIFIED_SITE_CONFIG.seo,
        siteUrl: "https://sahabulislamsifat.web.app",
      },
    });
    assert.equal(legacyPayload.seo.siteUrl, DEFAULT_CANONICAL_SITE_URL);

    const customPayload = parseSiteConfigPayload({
      ...VERIFIED_SITE_CONFIG,
      seo: {
        ...VERIFIED_SITE_CONFIG.seo,
        siteUrl: "https://sahabulislamsifat.me",
      },
    });
    assert.equal(customPayload.seo.siteUrl, "https://sahabulislamsifat.me");
  } finally {
    if (previousEnv === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previousEnv;
    }
  }
});

test("buildPublicPageMetadata constructs canonical URLs, OG fallback, and Twitter large card", () => {
  const meta = buildPublicPageMetadata({
    title: "Work",
    description: "Production systems by Sahabul Islam Sifat.",
    path: "/work",
    siteConfig: VERIFIED_SITE_CONFIG,
    siteUrl: DEFAULT_CANONICAL_SITE_URL,
    imageUrl: "https://media.sahabulislamsifat.me/cover.png",
  });

  assert.equal(meta.alternates?.canonical, `${DEFAULT_CANONICAL_SITE_URL}/work`);
  assert.equal((meta.twitter as { card?: string } | undefined)?.card, "summary_large_image");
  assert.ok(Array.isArray(meta.openGraph?.images));

  const fallbackOgMeta = buildPublicPageMetadata({
    title: "Story",
    description: "Engineering story.",
    path: "/story",
    siteConfig: VERIFIED_SITE_CONFIG,
    siteUrl: DEFAULT_CANONICAL_SITE_URL,
  });
  const ogImages = fallbackOgMeta.openGraph?.images as Array<{ url: string }> | undefined;
  assert.equal(ogImages?.[0]?.url, `${DEFAULT_CANONICAL_SITE_URL}/opengraph-image`);

  const routeOgMeta = buildPublicPageMetadata({
    title: "Fly With Safety — Work",
    description: "Case study.",
    path: "/work/fly-with-safety",
    siteConfig: VERIFIED_SITE_CONFIG,
    siteUrl: DEFAULT_CANONICAL_SITE_URL,
  });
  assert.equal(
    (routeOgMeta.openGraph?.images as Array<{ url: string }>)[0]?.url,
    `${DEFAULT_CANONICAL_SITE_URL}/opengraph-image`
  );
  assert.equal(routeOgMeta.openGraph?.locale, "en_US");
  assert.deepEqual(routeOgMeta.openGraph?.alternateLocale, ["bn_BD"]);
});

test("published field-note query excludes drafts and sorts by publish/update time", () => {
  assert.deepEqual(buildPublishedFieldNoteQuery(), {
    where: { isPublished: true },
    orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
  });
});

test("published field notes always retain or backfill publishedAt", () => {
  const existing = new Date("2026-12-03T00:00:00.000Z");

  assert.equal(resolveFieldNotePublishedAt(true, null, existing), existing);
  assert.ok(resolveFieldNotePublishedAt(true, null) instanceof Date);
  assert.equal(resolveFieldNotePublishedAt(false, null, existing), null);
  assert.equal(resolveFieldNotePublishedAt(false, undefined, existing), existing);
});

test("published field-note DTOs normalize Prisma and cached ISO timestamps", () => {
  const date = new Date("2026-12-03T00:00:00.000Z");
  const iso = "2026-12-03T00:00:00.000Z";

  assert.equal(serializeFieldNoteTimestamp(date), iso);
  assert.equal(serializeFieldNoteTimestamp(iso), iso);
  assert.equal(serializeNullableFieldNoteTimestamp(null), null);
  assert.equal(serializeNullableFieldNoteTimestamp(iso), iso);
});

test("runtime CPU helpers normalize load and calculate sampled host utilization", () => {
  assert.equal(computeNormalizedLoadPercent(2, 8), 25);
  assert.equal(computeNormalizedLoadPercent(12, 8), 100);
  assert.equal(
    computeHostCpuPercent(
      [
        { user: 100, nice: 0, sys: 0, idle: 900, irq: 0 },
        { user: 100, nice: 0, sys: 0, idle: 900, irq: 0 },
      ],
      [
        { user: 150, nice: 0, sys: 0, idle: 950, irq: 0 },
        { user: 190, nice: 0, sys: 0, idle: 910, irq: 0 },
      ]
    ),
    70
  );
});

test("note and project JSON-LD include canonical content while omitting private project repositories", () => {
  const note = buildFieldNoteJsonLd(
    {
      slug: "cache-boundaries",
      title: "Cache Boundaries",
      summary: "A short field note.",
      publishedAt: null,
      updatedAt: "2026-12-03T00:00:00.000Z",
    },
    DEFAULT_CANONICAL_SITE_URL
  );
  assert.equal(note["@type"], "BlogPosting");
  assert.equal(note.datePublished, "2026-12-03T00:00:00.000Z");
  assert.equal(note.url, `${DEFAULT_CANONICAL_SITE_URL}/notes/cache-boundaries`);

  const projectWithPrivateRepo = {
    slug: "private-case-study",
    title: "Private Case Study",
    tagline: "A shipped application.",
    category: "FULL_STACK",
    productType: "Web Application",
    techStack: ["Next.js", "PostgreSQL"],
    liveUrl: "https://example.com",
    repoUrl: "https://github.com/private/repository",
  };
  const project = buildProjectJsonLd(projectWithPrivateRepo, DEFAULT_CANONICAL_SITE_URL);
  assert.equal(project["@type"], "SoftwareApplication");
  assert.equal(project.url, `${DEFAULT_CANONICAL_SITE_URL}/work/private-case-study`);
  assert.equal(JSON.stringify(project).includes("private/repository"), false);
});

test("Vercel build config and security headers are configured and apphosting.yaml is removed", async () => {
  const rootDir = process.cwd();
  assert.equal(existsSync(path.join(rootDir, "apphosting.yaml")), false);

  const pkg = JSON.parse(
    readFileSync(path.join(rootDir, "package.json"), "utf8")
  ) as { scripts?: Record<string, string> };
  assert.equal(pkg.scripts?.postinstall, "prisma generate");
  assert.equal(pkg.scripts?.build, "prisma generate && next build");

  assert.equal(typeof adminRootLayoutMetadataModule, "function");
  assert.deepEqual(
    typeof adminMetadata.robots === "object" ? adminMetadata.robots?.index : null,
    false
  );
  assert.deepEqual(
    typeof adminMetadata.robots === "object" ? adminMetadata.robots?.follow : null,
    false
  );
  assert.equal(typeof nextConfig.headers, "function");
  const headerRules = await nextConfig.headers!();
  assert.ok(headerRules.length >= 2);
  const allHeaders = headerRules.flatMap((rule) => rule.headers.map((h) => h.key));
  const keys = new Set(allHeaders);
  for (const requiredHeader of [
    "X-Content-Type-Options",
    "Referrer-Policy",
    "X-Frame-Options",
    "Permissions-Policy",
    "X-Robots-Tag",
  ]) {
    assert.equal(keys.has(requiredHeader), true, `Missing ${requiredHeader}`);
  }
});

test("Pass F i18n resolution, Biography JSON-LD, Certificate previewer, and single footer switcher hold", () => {
  assert.equal(resolveInitialLocale("bn", ["en-US"]), "bn");
  assert.equal(resolveInitialLocale("en", ["bn-BD"]), "en");
  assert.equal(resolveInitialLocale(null, ["bn-BD", "en-US"]), "bn");
  assert.equal(resolveInitialLocale(undefined, ["bn"]), "bn");
  assert.equal(resolveInitialLocale(undefined, ["en-US"]), "en");
  assert.equal(resolveInitialLocale(undefined, null), "en");

  assert.ok(BN_MESSAGES.storyPage.bioHeading.includes("ঢাকা"));
  assert.ok(EN_MESSAGES.hero.defaultTitle.includes("AI-First"));
  assert.ok(BN_MESSAGES.hero.defaultTitle.includes("এআই-ফার্স্ট"));

  const ld = buildPersonWebsiteJsonLd(
    VERIFIED_SITE_CONFIG,
    DEFAULT_CANONICAL_SITE_URL,
    ["https://github.com/sahabulislamsifat"]
  );
  const serialized = JSON.stringify(ld);
  const personNode = ld["@graph"][0] as Record<string, unknown>;
  const alumni = personNode.alumniOf as Array<{ name: string; sameAs?: string }>;
  assert.ok(Array.isArray(alumni) && alumni.length >= 2);
  assert.equal(alumni[0]?.name, "Dhaka Central University");
  assert.equal(alumni[0]?.sameAs, "https://dcu.ac.bd");
  assert.equal(alumni[1]?.name, "Dhaka Udyan Govt. College");
  assert.deepEqual(personNode.knowsLanguage, ["bn", "en"]);
  assert.equal(serialized.includes("+880"), false);

  assert.equal(hasVisibleCertificates([]), false);
  assert.equal(hasVisibleCertificates([{ isVisible: false }]), false);
  assert.equal(hasVisibleCertificates([{ isVisible: true }]), true);

  const drivePreview = resolveCertificatePreviewMedia({
    title: "Verified Credential",
    driveUrl: "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view",
  });
  assert.equal(drivePreview.kind, "drive-iframe");
  if (drivePreview.kind === "drive-iframe") {
    assert.ok(
      drivePreview.embedUrl.startsWith("https://drive.google.com/file/d/")
    );
    assert.ok(drivePreview.embedUrl.endsWith("/preview"));
  }

  const imagePreview = resolveCertificatePreviewMedia({
    title: "R2 Thumbnail",
    driveUrl: "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view",
    previewImageUrl: "https://media.sahabulislamsifat.me/cert.webp",
  });
  assert.equal(imagePreview.kind, "image");

  assert.ok(VERIFIED_SKILL_TRACKS.length >= 4);
  for (const track of VERIFIED_SKILL_TRACKS) {
    assert.ok(track.slug.length > 0);
    assert.ok(
      VERIFIED_CAPABILITIES.some((cap) => cap.trackId === track.id),
      `Expected VERIFIED_CAPABILITIES to populate track ${track.id}`
    );
  }

  const rootDir = process.cwd();
  const footerSrc = readFileSync(
    path.join(rootDir, "src/components/chrome/site-footer.tsx"),
    "utf8"
  );
  const navSrc = readFileSync(
    path.join(rootDir, "src/components/chrome/floating-pill-nav.tsx"),
    "utf8"
  );
  const popoverSrc = readFileSync(
    path.join(rootDir, "src/components/chrome/theme-accent-popover.tsx"),
    "utf8"
  );
  assert.ok(footerSrc.includes("footer-locale-switcher"));
  assert.equal(navSrc.includes("locale-switcher"), false);
  assert.equal(navSrc.includes("setLocale"), false);
  assert.equal(popoverSrc.includes("setLocale"), false);
});

test("public contact permits only the approved business WhatsApp and omits private PII", () => {
  const normalized = parseSiteConfigPayload(VERIFIED_SITE_CONFIG);
  assert.equal(normalized.contact.whatsappNumber, "+880 1571-527837");
  assert.equal(normalized.contact.whatsappUrl, "https://wa.me/8801571527837");
  assert.equal(
    VERIFIED_PROFILE_LINKS.some(
      (link) =>
        link.id === "link-whatsapp" &&
        link.url === "https://wa.me/8801571527837" &&
        link.iconKey === "whatsapp"
    ),
    true
  );

  const serializedBaseline = JSON.stringify(VERIFIED_SITE_CONFIG);
  const phoneCandidates = Array.from(
    serializedBaseline.matchAll(/(?:\+?880[\s()-]?)?0?1[3-9](?:[\s()-]?\d){8}/gu),
    ([candidate]) => {
      const digits = candidate.replace(/\D/gu, "");
      return digits.startsWith("880")
        ? digits
        : `880${digits.replace(/^0/u, "")}`;
    }
  );
  assert.ok(phoneCandidates.length > 0);
  assert.deepEqual(new Set(phoneCandidates), new Set(["8801571527837"]));
  assert.equal(
    siteConfigDraftSchema.safeParse({
      ...VERIFIED_SITE_CONFIG,
      contact: {
        ...VERIFIED_SITE_CONFIG.contact,
        personalPhone: "01700000000",
      },
    }).success,
    false
  );
  assert.doesNotMatch(
    serializedBaseline,
    /"(?:dateOfBirth|birthDate|streetAddress|houseAddress|villageAddress|refereePhone|refereeEmail|physicalAttributes)"\s*:/iu
  );
});
