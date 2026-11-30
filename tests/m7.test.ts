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
  buildPublicPageMetadata,
  buildRobotsConfig,
  buildSitemapEntries,
  getCanonicalSiteUrl,
} from "../src/lib/seo";
import { parseSiteConfigPayload } from "../src/lib/validations";
import { VERIFIED_PROJECTS, VERIFIED_SITE_CONFIG } from "../src/lib/verified-baseline";

test("getCanonicalSiteUrl migrates legacy .web.app URLs to Vercel canonical URL and respects overrides", () => {
  const previousEnv = process.env.NEXT_PUBLIC_SITE_URL;

  try {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    assert.equal(getCanonicalSiteUrl(undefined), DEFAULT_CANONICAL_SITE_URL);
    assert.equal(
      getCanonicalSiteUrl("https://sahabulislamsifat.web.app"),
      DEFAULT_CANONICAL_SITE_URL
    );
    assert.equal(
      getCanonicalSiteUrl("https://sahabulislamsifat.com/"),
      "https://sahabulislamsifat.com"
    );

    process.env.NEXT_PUBLIC_SITE_URL = "https://preview-test.sahabulislamsifat.vercel.app/";
    assert.equal(
      getCanonicalSiteUrl("https://sahabulislamsifat.com"),
      "https://preview-test.sahabulislamsifat.vercel.app"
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

test("buildPersonWebsiteJsonLd emits linked Person + WebSite graph without street or phone PII", () => {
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
        siteUrl: "https://sahabulislamsifat.com",
      },
    });
    assert.equal(customPayload.seo.siteUrl, "https://sahabulislamsifat.com");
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
    imageUrl: "https://media.sahabulislamsifat.vercel.app/cover.png",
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
    useRouteOgImage: true,
  });
  assert.equal(routeOgMeta.openGraph?.images, undefined);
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
  assert.ok(headerRules.length >= 1);
  const keys = new Set(headerRules[0].headers.map((h) => h.key));
  for (const requiredHeader of [
    "X-Content-Type-Options",
    "Referrer-Policy",
    "X-Frame-Options",
    "Permissions-Policy",
  ]) {
    assert.equal(keys.has(requiredHeader), true, `Missing ${requiredHeader}`);
  }
});
