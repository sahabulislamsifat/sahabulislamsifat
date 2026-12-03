import assert from "node:assert/strict";
import test from "node:test";
import {
  aggregateDeviceBreakdown,
  aggregateReferrerHosts,
  aggregateTopRoutes,
  buildTrafficBuckets,
  countUniquePaths,
  getDhakaStartOfTodayUtc,
} from "@/lib/admin-analytics";
import { computeSiteConfigDiff } from "@/lib/admin-diff";
import { resolveSurfaceImageUrl } from "@/lib/avatar";
import {
  applyDynamicHeroMetrics,
  bengaliDigits,
  calculatePortfolioCounts,
} from "@/lib/portfolio-metrics";
import { buildOtpAuthUri } from "@/lib/totp";
import { generateTotpQrSvg, svgToDataUrl } from "@/lib/totp-qr";
import {
  buildSplineAreaPath,
  monotonePath,
  niceAxisMax,
} from "@/lib/traffic-chart-spline";
import {
  normalizeVideoShowcaseInput,
  parseExternalVideoUrl,
} from "@/lib/video-showcase";
import {
  MAX_SERVER_MEDIA_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,
  capabilityPatchSchema,
  experiencePatchSchema,
  fieldNotePatchSchema,
  fieldNoteSchema,
  mediaAltTextSchema,
  nowEntryPatchSchema,
  profileLinkPatchSchema,
  projectPatchSchema,
  quoteBandSchema,
  siteConfigDraftSchema,
  siteConfigPatchSchema,
  storyChapterPatchSchema,
  totpManageActionSchema,
  trafficRangeSchema,
  validateServerUploadMetadata,
  videoPresignSchema,
} from "@/lib/validations";
import { VERIFIED_SITE_CONFIG } from "@/lib/verified-baseline";

test("computeSiteConfigDiff returns empty array when synced and exact field diffs when edited", () => {
  assert.deepEqual(
    computeSiteConfigDiff(VERIFIED_SITE_CONFIG, VERIFIED_SITE_CONFIG),
    []
  );

  const modifiedDraft = siteConfigDraftSchema.parse({
    ...VERIFIED_SITE_CONFIG,
    identity: {
      ...VERIFIED_SITE_CONFIG.identity,
      statusLabel: "Open for Senior Full-Stack Roles",
    },
    seo: {
      ...VERIFIED_SITE_CONFIG.seo,
      title: "Sahabul Islam Sifat — Systems & 3D Web",
    },
    contact: {
      ...VERIFIED_SITE_CONFIG.contact,
      availabilityNote: "Booking Q1 collaborations.",
    },
  });

  const diffs = computeSiteConfigDiff(modifiedDraft, VERIFIED_SITE_CONFIG);
  assert.equal(diffs.length, 3);
  assert.deepEqual(
    diffs.map((d) => `${d.section}:${d.field}`),
    [
      "Identity:identity.statusLabel",
      "SEO:seo.title",
      "Contact:contact.availabilityNote",
    ]
  );
  assert.equal(
    diffs[0]?.liveValue,
    VERIFIED_SITE_CONFIG.identity.statusLabel
  );
  assert.equal(diffs[0]?.draftValue, "Open for Senior Full-Stack Roles");
});

test("traffic analytics helpers bucket 24h, 7d, and 30d series accurately", () => {
  const fixedNow = new Date("2026-11-30T12:15:00.000Z"); // 18:15 GMT+6
  const startToday = getDhakaStartOfTodayUtc(fixedNow);
  assert.equal(startToday.toISOString(), "2026-11-29T18:00:00.000Z");

  const sampleViews = [
    { path: "/", referrer: null, device: "desktop", createdAt: new Date("2026-11-30T11:30:00.000Z") },
    { path: "/", referrer: "github.com", device: "desktop", createdAt: new Date("2026-11-30T11:45:00.000Z") },
    { path: "/work", referrer: null, device: "mobile", createdAt: new Date("2026-11-29T10:00:00.000Z") },
    { path: "/story", referrer: null, device: "desktop", createdAt: new Date("2026-11-15T09:00:00.000Z") },
    { path: "/old", referrer: null, device: "desktop", createdAt: new Date("2026-10-01T00:00:00.000Z") }, // Outside 30d
  ];

  const buckets24h = buildTrafficBuckets(sampleViews, "24h", fixedNow);
  assert.equal(buckets24h.length, 24);
  assert.equal(
    buckets24h.reduce((sum, b) => sum + b.views, 0),
    2
  );

  const buckets7d = buildTrafficBuckets(sampleViews, "7d", fixedNow);
  assert.equal(buckets7d.length, 7);
  assert.equal(
    buckets7d.reduce((sum, b) => sum + b.views, 0),
    3
  );

  const buckets30d = buildTrafficBuckets(sampleViews, "30d", fixedNow);
  assert.equal(buckets30d.length, 30);
  assert.equal(
    buckets30d.reduce((sum, b) => sum + b.views, 0),
    4
  );

  const topRoutes = aggregateTopRoutes(sampleViews.slice(0, 4), 5);
  assert.deepEqual(topRoutes, [
    { path: "/", views: 2, sharePct: 50 },
    { path: "/story", views: 1, sharePct: 25 },
    { path: "/work", views: 1, sharePct: 25 },
  ]);
  assert.equal(countUniquePaths(sampleViews.slice(0, 4)), 3);
});

test("admin Zod schemas accept valid mutations and reject invalid fields or unknown keys", () => {
  assert.equal(trafficRangeSchema.safeParse("24h").success, true);
  assert.equal(trafficRangeSchema.safeParse("7d").success, true);
  assert.equal(trafficRangeSchema.safeParse("30d").success, true);
  assert.equal(trafficRangeSchema.safeParse("90d").success, false);

  assert.equal(
    siteConfigPatchSchema.safeParse({
      contact: {
        email: "sahabulislamsifat@gmail.com",
        availabilityNote: "Open to select collaborations.",
      },
    }).success,
    true
  );
  assert.equal(
    siteConfigPatchSchema.safeParse({
      testimonials: [],
    }).success,
    false
  );

  assert.equal(
    mediaAltTextSchema.safeParse({ altText: "System schematic banner" }).success,
    true
  );
  assert.equal(mediaAltTextSchema.safeParse({ altText: null }).success, true);
  assert.equal(
    mediaAltTextSchema.safeParse({ altText: "ok", url: "https://x.com" }).success,
    false
  );

  assert.equal(
    projectPatchSchema.safeParse({ isPublished: false, sortOrder: 2 }).success,
    true
  );
  assert.equal(
    projectPatchSchema.safeParse({ slug: "INVALID SLUG" }).success,
    false
  );

  assert.equal(
    experiencePatchSchema.safeParse({ showOnResume: false }).success,
    true
  );
  assert.equal(
    capabilityPatchSchema.safeParse({ tier: "CURRENTLY_EXPLORING" }).success,
    true
  );
  assert.equal(
    storyChapterPatchSchema.safeParse({ chapterNumber: 5 }).success,
    false
  );
  assert.equal(
    nowEntryPatchSchema.safeParse({ bucket: "Paused" }).success,
    false
  );
  assert.equal(
    profileLinkPatchSchema.safeParse({ iconKey: "github", category: "Work" }).success,
    true
  );

  assert.equal(
    totpManageActionSchema.safeParse({ action: "setup" }).success,
    true
  );
  assert.equal(
    totpManageActionSchema.safeParse({
      action: "disable",
      code: "123456",
    }).success,
    true
  );
  assert.equal(
    totpManageActionSchema.safeParse({
      action: "disable",
      code: "12ab",
    }).success,
    false
  );
});

test("Pass 5: FieldNote schemas, quoteBand diff, monotone spline, and server R2 upload bounds validate cleanly", () => {
  // FieldNote CRUD validation
  assert.equal(
    fieldNoteSchema.safeParse({
      slug: "zero-cors-r2-proxy",
      title: "Zero-CORS Cloudflare R2 Uploads",
      summary: "Why server-side multipart proxying prevents browser preflight failures.",
      bodyMd: "## Architecture\n\nUpload directly from Next.js API routes.",
      tags: ["Cloudflare R2", "Next.js"],
      isPublished: true,
    }).success,
    true
  );
  assert.equal(
    fieldNoteSchema.safeParse({
      slug: "Invalid Slug!",
      title: "Bad Note",
      summary: "Summary",
      bodyMd: "Body",
      tags: [],
      isPublished: false,
    }).success,
    false
  );
  assert.equal(
    fieldNotePatchSchema.safeParse({ isPublished: false, extraKey: 1 }).success,
    false
  );

  // Quote Band validation & diff tracking
  assert.equal(
    quoteBandSchema.safeParse({
      quote: "Create with purpose.",
      author: "Sahabul Islam Sifat",
      role: "Design-Minded Full-Stack Web Developer",
      context: "Dhaka",
      enabled: true,
    }).success,
    true
  );
  const editedQuoteDraft = siteConfigDraftSchema.parse({
    ...VERIFIED_SITE_CONFIG,
    quoteBand: {
      ...VERIFIED_SITE_CONFIG.quoteBand,
      enabled: false,
      quote: "Updated engineering philosophy.",
    },
  });
  const quoteDiffs = computeSiteConfigDiff(
    editedQuoteDraft,
    VERIFIED_SITE_CONFIG
  );
  assert.deepEqual(
    quoteDiffs.map((d) => `${d.section}:${d.field}`),
    ["Quote Band:quoteBand.enabled", "Quote Band:quoteBand.quote"]
  );

  // Fritsch-Carlson cubic Bezier spline helpers
  assert.equal(niceAxisMax(0), 2);
  assert.equal(niceAxisMax(7), 8);
  assert.equal(niceAxisMax(11), 12);

  const splineCoords = [
    { x: 12, y: 170 },
    { x: 112, y: 80 },
    { x: 212, y: 140 },
    { x: 312, y: 30 },
  ];
  const d = monotonePath(splineCoords);
  assert.equal(d.startsWith("M12.0,170.0 C"), true);
  assert.equal((d.match(/ C/g) ?? []).length, 3);
  const area = buildSplineAreaPath(splineCoords, 178);
  assert.equal(area.endsWith("L312.0,178.0 L12.0,178.0 Z"), true);

  // Server-side R2 upload validation (4 MB Vercel body limit)
  assert.equal(
    validateServerUploadMetadata({
      filename: "avatar.webp",
      mimeType: "image/webp",
      sizeBytes: MAX_SERVER_MEDIA_SIZE_BYTES,
      altText: "Owner avatar",
    }).success,
    true
  );
  assert.equal(
    validateServerUploadMetadata({
      filename: "oversized.png",
      mimeType: "image/png",
      sizeBytes: MAX_SERVER_MEDIA_SIZE_BYTES + 1,
    }).success,
    false
  );
  assert.equal(
    validateServerUploadMetadata({
      filename: "script.exe",
      mimeType: "application/octet-stream",
      sizeBytes: 1024,
    }).success,
    false
  );
});

test("Pass B: local TOTP QR SVG generation emits offline vector markup and Signals aggregators compute referrers/devices", async () => {
  const otpUri = buildOtpAuthUri(
    "sahabulislamsifat@gmail.com",
    "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP"
  );
  const svg = await generateTotpQrSvg(otpUri);
  assert.equal(svg.includes("<svg"), true);
  assert.equal(svg.includes("</svg>"), true);

  const externalUrls = (svg.match(/https?:\/\/[^\s"'<>]+/g) ?? []).filter(
    (url) => url !== "http://www.w3.org/2000/svg"
  );
  assert.deepEqual(externalUrls, []);

  const dataUrl = svgToDataUrl(svg);
  assert.equal(dataUrl.startsWith("data:image/svg+xml;charset=utf-8,"), true);

  const sampleViews = [
    {
      path: "/",
      referrer: "github.com",
      device: "desktop",
      createdAt: new Date("2026-12-01T10:00:00.000Z"),
    },
    {
      path: "/work",
      referrer: "github.com",
      device: "mobile",
      createdAt: new Date("2026-12-01T11:00:00.000Z"),
    },
    {
      path: "/story",
      referrer: null,
      device: "desktop",
      createdAt: new Date("2026-12-01T12:00:00.000Z"),
    },
  ];

  assert.deepEqual(aggregateReferrerHosts(sampleViews, 10), [
    { host: "github.com", views: 2, sharePct: 67 },
    { host: "(direct)", views: 1, sharePct: 33 },
  ]);

  assert.deepEqual(aggregateDeviceBreakdown(sampleViews), [
    { device: "desktop", label: "Desktop", views: 2, sharePct: 67 },
    { device: "mobile", label: "Mobile", views: 1, sharePct: 33 },
  ]);
});

test("Pass D: expanded SiteConfig schemas backfill defaults and preserve partial patches", async () => {
  const {
    DEFAULT_GLOBAL_PRESENCE,
    DEFAULT_HERO_METRICS,
    DEFAULT_VENTURES,
    parseSiteConfigPayload,
    projectPatchSchema,
    siteConfigPatchSchema,
  } = await import("../src/lib/validations");
  const { VERIFIED_SITE_CONFIG } = await import("../src/lib/verified-baseline");
  const { computeSiteConfigDiff } = await import("../src/lib/admin-diff");

  const legacyClone = structuredClone(VERIFIED_SITE_CONFIG) as Record<
    string,
    unknown
  >;
  delete legacyClone.ventures;
  delete legacyClone.globalPresence;
  const legacyIdentity = {
    ...(legacyClone.identity as Record<string, unknown>),
  };
  delete legacyIdentity.terminalHandle;
  legacyClone.identity = legacyIdentity;
  const legacyHero = { ...(legacyClone.hero as Record<string, unknown>) };
  delete legacyHero.metrics;
  legacyClone.hero = legacyHero;

  const parsedLegacy = parseSiteConfigPayload(legacyClone);

  assert.equal(parsedLegacy.identity.terminalHandle, "sifat");
  assert.deepEqual(parsedLegacy.hero.metrics, DEFAULT_HERO_METRICS);
  assert.deepEqual(parsedLegacy.ventures, DEFAULT_VENTURES);
  assert.deepEqual(parsedLegacy.globalPresence, DEFAULT_GLOBAL_PRESENCE);

  const partialSitePatch = siteConfigPatchSchema.parse({
    identity: {
      ...VERIFIED_SITE_CONFIG.identity,
      terminalHandle: "sifat-dev",
    },
  });
  assert.equal("ventures" in partialSitePatch, false);
  assert.equal("globalPresence" in partialSitePatch, false);
  assert.equal("hero" in partialSitePatch, false);
  assert.equal(partialSitePatch.identity?.terminalHandle, "sifat-dev");

  const validProjectPatch = projectPatchSchema.parse({
    productType: "Mobile App",
    showInMobileShowcase: true,
  });
  assert.equal(validProjectPatch.productType, "Mobile App");
  assert.equal(validProjectPatch.showInMobileShowcase, true);

  const partialProjectPatch = projectPatchSchema.parse({
    featured: false,
  });
  assert.equal("productType" in partialProjectPatch, false);
  assert.equal("showInMobileShowcase" in partialProjectPatch, false);

  const modified = parseSiteConfigPayload({
    ...parsedLegacy,
    identity: { ...parsedLegacy.identity, terminalHandle: "sifat-sh" },
    globalPresence: {
      ...parsedLegacy.globalPresence,
      baseCity: "Dhaka HQ",
    },
  });
  const diff = computeSiteConfigDiff(parsedLegacy, modified);
  assert.equal(diff.some((d) => d.section === "Identity"), true);
  assert.equal(diff.some((d) => d.section === "Global Presence"), true);
});

test("Pass E: Smart Auto-Sync, Google Drive parser, extensible SkillTrack/Certificate/Biography schemas, and zero PII", async () => {
  const {
    areSiteConfigPayloadsEqual,
    computeEffectiveHasUnpublished,
    computeSiteConfigDiff,
  } = await import("../src/lib/admin-diff");
  const {
    buildGoogleDrivePreviewUrl,
    extractGoogleDriveFileId,
    validateSafeCertificateUrl,
  } = await import("../src/lib/drive");
  const {
    certificateSchema,
    parseSiteConfigPayload,
    skillTrackSchema,
  } = await import("../src/lib/validations");
  const {
    VERIFIED_PROJECTS,
    VERIFIED_SKILL_TRACKS,
    VERIFIED_SITE_CONFIG,
  } = await import("../src/lib/verified-baseline");

  // 1. Smart Auto-Sync structural equality + key-order independence
  const reorderedClone = parseSiteConfigPayload({
    resumeMeta: VERIFIED_SITE_CONFIG.resumeMeta,
    contact: VERIFIED_SITE_CONFIG.contact,
    bilingualOverrides: VERIFIED_SITE_CONFIG.bilingualOverrides,
    biography: VERIFIED_SITE_CONFIG.biography,
    globalPresence: VERIFIED_SITE_CONFIG.globalPresence,
    ventures: VERIFIED_SITE_CONFIG.ventures,
    quoteBand: VERIFIED_SITE_CONFIG.quoteBand,
    stackLayers: VERIFIED_SITE_CONFIG.stackLayers,
    hero: VERIFIED_SITE_CONFIG.hero,
    seo: VERIFIED_SITE_CONFIG.seo,
    identity: VERIFIED_SITE_CONFIG.identity,
  });
  assert.equal(areSiteConfigPayloadsEqual(reorderedClone, VERIFIED_SITE_CONFIG), true);
  assert.equal(
    computeEffectiveHasUnpublished(reorderedClone, VERIFIED_SITE_CONFIG, 0),
    false
  );

  const editedDraft = parseSiteConfigPayload({
    ...VERIFIED_SITE_CONFIG,
    identity: { ...VERIFIED_SITE_CONFIG.identity, terminalHandle: "sifat-custom" },
    biography: {
      ...VERIFIED_SITE_CONFIG.biography,
      teaching: {
        ...VERIFIED_SITE_CONFIG.biography.teaching,
        period: "2021 – 2026",
      },
    },
    bilingualOverrides: {
      ...VERIFIED_SITE_CONFIG.bilingualOverrides,
      identityTitleBn: "ফুল-স্ট্যাক ইঞ্জিনিয়ার",
    },
  });
  assert.equal(
    computeEffectiveHasUnpublished(editedDraft, VERIFIED_SITE_CONFIG, 0),
    true
  );
  const passEDiffs = computeSiteConfigDiff(editedDraft, VERIFIED_SITE_CONFIG);
  assert.equal(passEDiffs.some((d) => d.section === "Biography"), true);
  assert.equal(passEDiffs.some((d) => d.section === "Bilingual"), true);

  // Revert back to live values -> Auto-Sync flips hasUnpublished back to false
  const revertedBack = parseSiteConfigPayload({
    ...editedDraft,
    identity: VERIFIED_SITE_CONFIG.identity,
    biography: VERIFIED_SITE_CONFIG.biography,
    bilingualOverrides: VERIFIED_SITE_CONFIG.bilingualOverrides,
  });
  assert.equal(
    computeEffectiveHasUnpublished(revertedBack, VERIFIED_SITE_CONFIG, 0),
    false
  );
  assert.equal(
    computeEffectiveHasUnpublished(revertedBack, VERIFIED_SITE_CONFIG, 1),
    true
  );

  // 2. Google Drive parser & URL security checks
  assert.equal(validateSafeCertificateUrl("https://drive.google.com/file/d/1AbCDefGhIjKlMnOpQr/view"), true);
  assert.equal(validateSafeCertificateUrl("javascript:alert(1)"), false);
  assert.equal(validateSafeCertificateUrl("http://drive.google.com/file/d/123456789012/view"), false);
  assert.equal(
    extractGoogleDriveFileId("https://drive.google.com/file/d/1AbCDefGhIjKlMnOpQr/view?usp=sharing"),
    "1AbCDefGhIjKlMnOpQr"
  );
  assert.equal(
    extractGoogleDriveFileId("https://drive.google.com/open?id=1ZyXWVutSrQpOnMlKjIh"),
    "1ZyXWVutSrQpOnMlKjIh"
  );
  assert.equal(
    extractGoogleDriveFileId("https://docs.google.com/document/d/1DocSampleId123456/edit"),
    "1DocSampleId123456"
  );
  assert.equal(
    buildGoogleDrivePreviewUrl("1AbCDefGhIjKlMnOpQr"),
    "https://drive.google.com/file/d/1AbCDefGhIjKlMnOpQr/preview"
  );

  // 3. Extensible SkillTrack (custom discipline zero code edits) & Certificate schema
  assert.equal(VERIFIED_SKILL_TRACKS.length, 4);
  const customTrack = skillTrackSchema.parse({
    slug: "video-editing",
    name: "Video Editing",
    description: "Post-production color grading and motion storytelling.",
    iconKey: "video",
    sortOrder: 5,
    isVisible: true,
  });
  assert.equal(customTrack.slug, "video-editing");

  const validCert = certificateSchema.parse({
    title: "AI Agent Systems Certificate",
    issuer: "Google Developers",
    issuedLabel: "2026",
    category: "Software & AI",
    driveUrl: "https://drive.google.com/file/d/1AbCDefGhIjKlMnOpQr/view",
    sortOrder: 1,
    isVisible: true,
  });
  assert.equal(validCert.category, "Software & AI");

  assert.equal(
    certificateSchema.safeParse({
      title: "Unsafe",
      issuer: "Test",
      issuedLabel: "2026",
      category: "Academic",
      driveUrl: "javascript:alert(1)",
      sortOrder: 1,
      isVisible: true,
    }).success,
    false
  );

  // 4. Biography Dhaka Central University priority + strict zero-PII audit
  assert.equal(
    VERIFIED_SITE_CONFIG.biography.education[0]?.institution,
    "Dhaka Central University"
  );
  assert.equal(
    VERIFIED_SITE_CONFIG.biography.education[0]?.institutionUrl,
    "https://dcu.ac.bd"
  );
  const serializedAll = `${JSON.stringify(VERIFIED_SITE_CONFIG)}\n${JSON.stringify(VERIFIED_PROJECTS)}`;
  assert.equal(/References Available|Academic Credentials/i.test(serializedAll), false);
  const normalizedPhones = Array.from(
    serializedAll.matchAll(/(?:\+?880[\s()-]?)?0?1[3-9](?:[\s()-]?\d){8}/gu),
    ([candidate]) => {
      const digits = candidate.replace(/\D/gu, "");
      return digits.startsWith("880")
        ? digits
        : `880${digits.replace(/^0/u, "")}`;
    }
  );
  assert.deepEqual(new Set(normalizedPhones), new Set(["8801571527837"]));
});

test("Audit Pass 1: adminFetch handles timeout, HTML 5xx, 401, and happy-path JSON without throwing", async () => {
  const { adminFetch } = await import("../src/lib/admin-fetch");
  const originalFetch = globalThis.fetch;

  try {
    // 1. Timeout AbortController simulation
    globalThis.fetch = ((_url: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener(
          "abort",
          () => {
            const err = new Error("Aborted");
            err.name = "AbortError";
            reject(err);
          },
          { once: true }
        );
      })) as typeof fetch;

    const timedOutRes = await adminFetch("/api/admin/certificates", {
      method: "POST",
      body: { title: "Timeout test" },
      timeoutMs: 120,
    });
    assert.equal(timedOutRes.ok, false);
    if (!timedOutRes.ok) {
      assert.equal(timedOutRes.timedOut, true);
      assert.equal(timedOutRes.status, 408);
      assert.match(timedOutRes.error, /timed out/i);
    }

    // 2. HTML 502 error response must not crash JSON parser
    globalThis.fetch = (async () =>
      new Response("<html><body>502 Bad Gateway</body></html>", {
        status: 502,
        statusText: "Bad Gateway",
        headers: { "Content-Type": "text/html" },
      })) as typeof fetch;

    const htmlErrorRes = await adminFetch("/api/admin/certificates", {
      method: "POST",
      body: {},
    });
    assert.equal(htmlErrorRes.ok, false);
    if (!htmlErrorRes.ok) {
      assert.equal(htmlErrorRes.status, 502);
      assert.match(htmlErrorRes.error, /502/);
    }

    // 3. 401 session expired handling (non-throwing without browser window)
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: "Unauthorized owner session." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;

    const unauthorizedRes = await adminFetch("/api/admin/certificates", {
      redirectOnUnauthorized: false,
    });
    assert.equal(unauthorizedRes.ok, false);
    if (!unauthorizedRes.ok) {
      assert.equal(unauthorizedRes.status, 401);
      assert.equal(unauthorizedRes.unauthorized, true);
    }

    // 4. Happy path JSON response
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ saved: true, revision: 12 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;

    const okRes = await adminFetch<{ saved: boolean; revision: number }>(
      "/api/admin/certificates",
      {
        method: "POST",
        body: { title: "Valid" },
      }
    );
    assert.equal(okRes.ok, true);
    if (okRes.ok) {
      assert.equal(okRes.status, 200);
      assert.equal(okRes.data.saved, true);
      assert.equal(okRes.data.revision, 12);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Audit Pass 1: bilingual CMS Zod schemas, pickLocalized fallback, and /admin/telemetry contracts", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { normalizeOptionalBn, pickLocalized, pickLocalizedList } = await import(
    "../src/lib/i18n/localize"
  );
  const { computeEffectiveHasUnpublished, computeSiteConfigDiff } =
    await import("../src/lib/admin-diff");
  const {
    capabilitySchema,
    certificateSchema,
    experienceSchema,
    nowEntrySchema,
    parseSiteConfigPayload,
    profileLinkSchema,
    projectSchema,
    storyChapterSchema,
  } = await import("../src/lib/validations");

  // Fallback helper verification
  assert.equal(pickLocalized("en", "Hello", "হ্যালো"), "Hello");
  assert.equal(pickLocalized("bn", "Hello", "হ্যালো"), "হ্যালো");
  assert.equal(pickLocalized("bn", "Hello", "   "), "Hello");
  assert.equal(pickLocalized("bn", "Hello", null), "Hello");
  assert.deepEqual(pickLocalizedList("bn", ["EN item"], []), ["EN item"]);
  assert.deepEqual(pickLocalizedList("bn", ["EN item"], [" বাংলা "]), ["বাংলা"]);
  assert.equal(normalizeOptionalBn("  "), null);
  assert.equal(normalizeOptionalBn(" ঢাকা "), "ঢাকা");

  // Bilingual optional *Bn fields across entities
  const proj = projectSchema.parse({
    slug: "bilingual-sample",
    title: "Sample Build",
    titleBn: "স্যাম্পল বিল্ড",
    tagline: "Tagline",
    taglineBn: null,
    overview: "Overview",
    role: "Lead",
    category: "FULL_STACK",
    productType: "Web Application",
    statusLabel: "Live",
    previewVariant: "booking",
    techStack: ["Next.js"],
    layersTouched: ["Interface"],
    caseStudyMd: "# Hello",
    caseStudyMdBn: "# হ্যালো",
    featured: true,
    showInMobileShowcase: false,
    isPublished: true,
    sortOrder: 1,
    coverMediaId: "",
  });
  assert.equal(proj.titleBn, "স্যাম্পল বিল্ড");
  assert.equal(proj.coverMediaId, null);

  const exp = experienceSchema.parse({
    organization: "Fly With Safety",
    organizationBn: "ফ্লাই উইথ সেফটি",
    role: "Lead",
    periodLabel: "2025 – Present",
    summary: "Built SaaS platform.",
    highlights: ["RBAC"],
    highlightsBn: ["রোল ভিত্তিক অ্যাক্সেস"],
    techStack: ["Next.js"],
    layersTouched: ["API"],
    isCurrent: true,
    showOnResume: true,
    sortOrder: 1,
  });
  assert.deepEqual(exp.highlightsBn, ["রোল ভিত্তিক অ্যাক্সেস"]);

  const cap = capabilitySchema.parse({
    name: "Next.js App Router",
    nameBn: "নেক্সট.জেএস অ্যাপ রাউটার",
    tier: "CORE_STACK",
    category: "Frontend",
    categoryBn: "ফ্রন্টএন্ড",
    summary: "SSR & RSC",
    summaryBn: "এসএসআর ও আরএসসি",
    deliverables: ["App Router"],
    deliverablesBn: ["অ্যাপ রাউটার"],
    sortOrder: 1,
    trackId: "",
  });
  assert.equal(cap.trackId, null);

  const cert = certificateSchema.parse({
    title: "Engineering Honor",
    titleBn: "ইঞ্জিনিয়ারিং সম্মাননা",
    issuer: "DCU",
    issuerBn: "ডিসিইউ",
    issuedLabel: "2026",
    issuedLabelBn: "২০২৬",
    category: "Academic",
    driveUrl: "https://drive.google.com/file/d/1AbCDefGhIjKlMnOpQr/view",
    previewMediaId: "",
    summary: "",
    summaryBn: null,
    sortOrder: 1,
    isVisible: true,
  });
  assert.equal(cert.previewMediaId, null);
  assert.equal(cert.issuedLabelBn, "২০২৬");

  const story = storyChapterSchema.parse({
    chapterNumber: 1,
    eyebrow: "01 / START",
    eyebrowBn: "০১ / সূচনা",
    title: "Origins",
    titleBn: "শুরু",
    bodyMd: "Story body",
    bodyMdBn: "গল্পের বিবরণ",
    takeawayLabel: "Takeaway",
    takeawayLabelBn: "শিক্ষা",
    takeawayQuote: "Keep building.",
    takeawayQuoteBn: "নির্মাণ চালিয়ে যান।",
  });
  assert.equal(story.titleBn, "শুরু");

  const now = nowEntrySchema.parse({
    bucket: "Building",
    title: "AI CMS",
    titleBn: "এআই সিএমএস",
    detail: "Shipping bilingual tools.",
    detailBn: "দ্বিভাষিক টুলস তৈরি।",
    sortOrder: 1,
  });
  assert.equal(now.titleBn, "এআই সিএমএস");

  const lnk = profileLinkSchema.parse({
    label: "GitHub",
    labelBn: "গিটহাব",
    handle: "@sahabulislamsifat",
    description: "Source repositories",
    descriptionBn: "সোর্স কোড রিপোজিটরি",
    url: "https://github.com/sahabulislamsifat",
    category: "Work",
    iconKey: "github",
    featured: true,
    sortOrder: 1,
  });
  assert.equal(lnk.labelBn, "গিটহাব");

  // Smart Auto-Sync ignores absent vs null optional *Bn keys
  const base = parseSiteConfigPayload(VERIFIED_SITE_CONFIG);
  const withoutOptionalBn = parseSiteConfigPayload({
    ...VERIFIED_SITE_CONFIG,
    contact: { ...VERIFIED_SITE_CONFIG.contact, availabilityNoteBn: undefined },
  });
  const withNullContactBn = parseSiteConfigPayload({
    ...VERIFIED_SITE_CONFIG,
    contact: { ...VERIFIED_SITE_CONFIG.contact, availabilityNoteBn: null },
  });
  assert.equal(
    computeEffectiveHasUnpublished(withNullContactBn, withoutOptionalBn, 0),
    false
  );
  const withContactBnEdit = parseSiteConfigPayload({
    ...VERIFIED_SITE_CONFIG,
    contact: {
      ...VERIFIED_SITE_CONFIG.contact,
      availabilityNoteBn: "সিনিয়র ফুল-স্ট্যাক ভূমিকায় কাজের জন্য উন্মুক্ত।",
    },
  });
  assert.equal(
    computeEffectiveHasUnpublished(withContactBnEdit, base, 0),
    true
  );
  assert.equal(
    computeSiteConfigDiff(withContactBnEdit, base).some(
      (d) => d.field === "contact.availabilityNoteBn"
    ),
    true
  );

  // Control Plane UI, telemetry redirect, and audit report contracts
  const repoRoot = process.cwd();
  const topBarSrc = fs.readFileSync(
    path.join(repoRoot, "src/components/admin/top-publish-bar.tsx"),
    "utf8"
  );
  const sidebarSrc = fs.readFileSync(
    path.join(repoRoot, "src/components/admin/admin-sidebar.tsx"),
    "utf8"
  );
  const overviewSrc = fs.readFileSync(
    path.join(repoRoot, "src/components/admin/overview-dashboard.tsx"),
    "utf8"
  );
  const telemetryPageSrc = fs.readFileSync(
    path.join(repoRoot, "src/app/admin/(dashboard)/telemetry/page.tsx"),
    "utf8"
  );
  const analyticsRedirectSrc = fs.readFileSync(
    path.join(repoRoot, "src/app/admin/(dashboard)/analytics/page.tsx"),
    "utf8"
  );
  const infraRedirectSrc = fs.readFileSync(
    path.join(repoRoot, "src/app/admin/(dashboard)/infrastructure/page.tsx"),
    "utf8"
  );

  assert.equal(topBarSrc.includes('data-testid="top-bar-view-live-site"'), true);
  assert.equal(sidebarSrc.includes('data-testid="admin-locale-switcher"'), true);
  assert.equal(sidebarSrc.includes("Live Site"), false);
  assert.equal(sidebarSrc.includes('href="/"'), false);
  assert.equal(overviewSrc.includes("Live Site"), false);
  assert.equal(overviewSrc.includes('href="/"'), false);
  assert.equal(telemetryPageSrc.includes("requireAdminPageSession"), true);
  assert.equal(analyticsRedirectSrc.includes('redirect("/admin/telemetry")'), true);
  assert.equal(infraRedirectSrc.includes('redirect("/admin/telemetry")'), true);
  assert.equal(
    fs.existsSync(path.join(repoRoot, "docs/FINAL_AUDIT_REPORT.md")),
    false
  );
});

test("Audit Pass 2: complete Bangladeshi Bangla baseline coverage, single footer switcher, and live GitHub sync privacy contracts", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { pickLocalizedList, pickLocalizedText } = await import(
    "../src/lib/i18n/localize"
  );
  const { BN_MESSAGES, EN_MESSAGES } = await import(
    "../src/lib/i18n/messages"
  );
  const {
    VERIFIED_CAPABILITIES,
    VERIFIED_EXPERIENCES,
    VERIFIED_NOW_ENTRIES,
    VERIFIED_PROFILE_LINKS,
    VERIFIED_PROJECTS,
    VERIFIED_SKILL_TRACKS,
    VERIFIED_STORY_CHAPTERS,
  } = await import("../src/lib/verified-baseline");
  const {
    createUnavailableGitHubSnapshot,
    fetchGitHubSnapshotFromApi,
    GITHUB_USERNAME,
    GITHUB_RETRY_DELAY_MS,
    GITHUB_TIMEOUT_MS,
    matchPublicProjectRepoStats,
    parseGitHubSnapshotPayload,
    resolveGitHubSnapshot,
  } = await import("../src/lib/github");

  // 1. pickLocalizedText / pickLocalizedList fallback verification
  assert.equal(pickLocalizedText("en", "Overview", "সারসংক্ষেপ"), "Overview");
  assert.equal(pickLocalizedText("bn", "Overview", "সারসংক্ষেপ"), "সারসংক্ষেপ");
  assert.equal(pickLocalizedText("bn", "Overview", "   "), "Overview");
  assert.deepEqual(
    pickLocalizedList("bn", ["A", "B"], null),
    ["A", "B"]
  );
  assert.deepEqual(
    pickLocalizedList("bn", ["A"], ["ক", " "]),
    ["ক"]
  );

  // 2. Bilingual message namespaces present
  assert.match(BN_MESSAGES.workPage.title, /[\u0980-\u09FF]/u);
  assert.match(BN_MESSAGES.github.syncNow, /[\u0980-\u09FF]/u);
  assert.ok(EN_MESSAGES.github.syncNow.length > 0);

  // 3. 100% baseline Bangladeshi Bangla completeness
  assert.equal(VERIFIED_PROJECTS.length, 10);
  for (const project of VERIFIED_PROJECTS) {
    assert.ok((project.titleBn ?? "").trim().length > 0, project.slug);
    assert.match(project.taglineBn ?? "", /[\u0980-\u09FF]/u, project.slug);
    assert.match(project.overviewBn ?? "", /[\u0980-\u09FF]/u, project.slug);
    assert.match(project.roleBn ?? "", /[\u0980-\u09FF]/u, project.slug);
    assert.match(project.productTypeBn ?? "", /[\u0980-\u09FF]/u, project.slug);
    assert.match(project.statusLabelBn ?? "", /[\u0980-\u09FF]/u, project.slug);
    const bnSections = (project.caseStudyMdBn ?? "").match(/^##\s+/gm) ?? [];
    assert.ok(
      bnSections.length >= 4,
      `${project.slug} expected >=4 Bangla case study sections, got ${bnSections.length}`
    );
  }

  assert.equal(VERIFIED_EXPERIENCES.length, 4);
  for (const exp of VERIFIED_EXPERIENCES) {
    assert.ok((exp.organizationBn ?? "").trim().length > 0);
    assert.match(exp.roleBn ?? "", /[\u0980-\u09FF]/u);
    assert.match(exp.summaryBn ?? "", /[\u0980-\u09FF]/u);
    assert.ok((exp.highlightsBn?.length ?? 0) > 0);
  }

  assert.equal(VERIFIED_SKILL_TRACKS.length, 4);
  for (const track of VERIFIED_SKILL_TRACKS) {
    assert.match(track.nameBn ?? "", /[\u0980-\u09FF]/u);
    assert.match(track.descriptionBn ?? "", /[\u0980-\u09FF]/u);
  }

  assert.equal(VERIFIED_CAPABILITIES.length, 26);
  for (const cap of VERIFIED_CAPABILITIES) {
    assert.ok((cap.nameBn ?? "").trim().length > 0);
    assert.match(cap.categoryBn ?? "", /[\u0980-\u09FF]/u);
  }

  assert.equal(VERIFIED_STORY_CHAPTERS.length, 4);
  for (const ch of VERIFIED_STORY_CHAPTERS) {
    assert.match(ch.eyebrowBn ?? "", /[\u0980-\u09FF]/u);
    assert.match(ch.titleBn ?? "", /[\u0980-\u09FF]/u);
    assert.match(ch.bodyMdBn ?? "", /[\u0980-\u09FF]/u);
    assert.match(ch.takeawayQuoteBn ?? "", /[\u0980-\u09FF]/u);
  }

  assert.equal(VERIFIED_NOW_ENTRIES.length, 3);
  for (const entry of VERIFIED_NOW_ENTRIES) {
    assert.match(entry.titleBn ?? "", /[\u0980-\u09FF]/u);
    assert.match(entry.detailBn ?? "", /[\u0980-\u09FF]/u);
  }

  assert.equal(VERIFIED_PROFILE_LINKS.length, 8);
  for (const link of VERIFIED_PROFILE_LINKS) {
    assert.ok((link.labelBn ?? "").trim().length > 0);
    assert.match(link.descriptionBn ?? "", /[\u0980-\u09FF]/u);
  }

  assert.match(
    VERIFIED_SITE_CONFIG.bilingualOverrides.seoTitleBn ?? "",
    /[\u0980-\u09FF]/u
  );
  assert.match(
    VERIFIED_SITE_CONFIG.bilingualOverrides.heroEyebrowBn ?? "",
    /[\u0980-\u09FF]/u
  );
  assert.match(
    VERIFIED_SITE_CONFIG.bilingualOverrides.identityLocationBn ?? "",
    /[\u0980-\u09FF]/u
  );
  assert.ok(
    VERIFIED_SITE_CONFIG.stackLayers.every(
      (layer) => (layer.traceBn?.length ?? 0) >= 2
    )
  );

  // 4. Single footer locale switcher contract
  const repoRoot = process.cwd();
  const footerSrc = fs.readFileSync(
    path.join(repoRoot, "src/components/chrome/site-footer.tsx"),
    "utf8"
  );
  const pillNavSrc = fs.readFileSync(
    path.join(repoRoot, "src/components/chrome/floating-pill-nav.tsx"),
    "utf8"
  );
  const chromeShellSrc = fs.readFileSync(
    path.join(repoRoot, "src/components/chrome/public-chrome-shell.tsx"),
    "utf8"
  );
  const themePopSrc = fs.readFileSync(
    path.join(repoRoot, "src/components/chrome/theme-accent-popover.tsx"),
    "utf8"
  );
  assert.equal(footerSrc.includes('data-slot="footer-locale-switcher"'), true);
  assert.equal(pillNavSrc.includes("footer-locale-switcher"), false);
  assert.equal(chromeShellSrc.includes("footer-locale-switcher"), false);
  assert.equal(themePopSrc.includes("footer-locale-switcher"), false);

  // 5. GitHub live payload parser, privacy boundary, and rate-limit fallback
  const snapshot = parseGitHubSnapshotPayload({
    userJson: {
      login: GITHUB_USERNAME,
      html_url: `https://github.com/${GITHUB_USERNAME}`,
      public_repos: 18,
      followers: 42,
      following: 7,
    },
    reposJson: [
      {
        name: "Anticyber",
        full_name: `${GITHUB_USERNAME}/Anticyber`,
        html_url: `https://github.com/${GITHUB_USERNAME}/Anticyber`,
        private: false,
        fork: false,
        stargazers_count: 14,
        forks_count: 3,
        language: "TypeScript",
        updated_at: "2026-12-01T10:00:00Z",
        pushed_at: "2026-12-01T10:00:00Z",
      },
      {
        name: "fly-with-safety",
        full_name: `${GITHUB_USERNAME}/fly-with-safety`,
        html_url: `https://github.com/${GITHUB_USERNAME}/fly-with-safety`,
        private: true,
        fork: false,
        stargazers_count: 99,
        forks_count: 9,
        language: "TypeScript",
      },
    ],
    eventsJson: Array.from({ length: 8 }, (_, idx) => ({
      id: String(idx + 1),
      type: "PushEvent",
      repo: { name: `${GITHUB_USERNAME}/Anticyber` },
      created_at: "2026-12-01T10:00:00Z",
    })),
    fetchedAt: "2026-12-02T12:00:00.000Z",
  });

  assert.equal(snapshot.status, "live");
  assert.equal(snapshot.lastSyncedAt, snapshot.fetchedAt);
  assert.equal(snapshot.publicRepos, 18);
  assert.equal(snapshot.followers, 42);
  assert.equal(snapshot.recentEvents.length, 5);
  assert.equal(snapshot.reposByName["fly-with-safety"], undefined);
  assert.deepEqual(snapshot.topLanguages, ["TypeScript"]);

  // Private projects strictly NEVER receive GitHub repo links/stats
  const flyWithSafety = VERIFIED_PROJECTS.find(
    (p) => p.slug === "fly-with-safety"
  );
  const biddingSaas = VERIFIED_PROJECTS.find(
    (p) => p.slug === "real-estate-bidding-saas"
  );
  assert.equal(flyWithSafety?.repoUrl ?? null, null);
  assert.equal(biddingSaas?.repoUrl ?? null, null);
  assert.equal(matchPublicProjectRepoStats(flyWithSafety?.repoUrl, snapshot), null);
  assert.equal(matchPublicProjectRepoStats(biddingSaas?.repoUrl, snapshot), null);
  assert.equal(
    matchPublicProjectRepoStats("https://github.com/other-org/repo", snapshot),
    null
  );
  assert.equal(
    matchPublicProjectRepoStats(
      `https://github.com/${GITHUB_USERNAME}/Anticyber.git`,
      snapshot
    )?.stars,
    14
  );

  const savedSnapshot = await resolveGitHubSnapshot({
    fetchLive: async () => ({ ok: false, reason: "rate_limit" }),
    readStored: async () => ({
      snapshot,
      lastSyncedAt: "2026-12-02T11:58:00.000Z",
    }),
    writeStored: async () => {
      assert.fail("Fallback must not persist stale data as a fresh snapshot");
    },
  });
  assert.equal(savedSnapshot.status, "cached_fallback");
  assert.equal(savedSnapshot.fallbackReason, "rate_limit");
  assert.equal(savedSnapshot.lastSyncedAt, "2026-12-02T11:58:00.000Z");
  assert.equal(
    matchPublicProjectRepoStats(
      `https://github.com/${GITHUB_USERNAME}/Anticyber`,
      savedSnapshot
    )?.stars,
    14
  );
  assert.equal(
    matchPublicProjectRepoStats(
      `https://github.com/${GITHUB_USERNAME}/fly-with-safety`,
      savedSnapshot
    ),
    null
  );

  let persistedSnapshot: typeof snapshot | null = null;
  const refreshed = await resolveGitHubSnapshot({
    fetchLive: async () => ({ ok: true, snapshot }),
    readStored: async () => null,
    writeStored: async (value) => {
      persistedSnapshot = value;
      return "2026-12-02T12:01:00.000Z";
    },
  });
  assert.equal(refreshed.status, "live");
  assert.equal(refreshed.lastSyncedAt, "2026-12-02T12:01:00.000Z");
  const persisted = persistedSnapshot as typeof snapshot | null;
  assert.equal(persisted?.followers, 42);
  assert.equal(
    Object.hasOwn(persisted ?? {}, "hasUnpublished"),
    false
  );

  const unavailable = createUnavailableGitHubSnapshot("2026-12-02T12:00:00.000Z");
  assert.equal(unavailable.status, "unavailable");
  assert.equal(
    matchPublicProjectRepoStats(
      `https://github.com/${GITHUB_USERNAME}/Anticyber`,
      unavailable
    ),
    null
  );

  // Transient 5xx and network errors retry once with exact GitHub headers.
  assert.equal(GITHUB_TIMEOUT_MS, 15_000);
  assert.equal(GITHUB_RETRY_DELAY_MS, 600);
  const requestCounts = new Map<string, number>();
  const retryDelays: number[] = [];
  const successResponse = (value: unknown) =>
    new Response(JSON.stringify(value), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  const retryFetch: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const count = (requestCounts.get(url.pathname) ?? 0) + 1;
    requestCounts.set(url.pathname, count);
    const headers = new Headers(init?.headers);
    assert.equal(headers.get("accept"), "application/vnd.github+json");
    assert.equal(headers.get("user-agent"), "sahabulislamsifat-portfolio");
    assert.equal(headers.get("x-github-api-version"), "2022-11-28");

    if (url.pathname === `/users/${GITHUB_USERNAME}`) {
      if (count === 1) return new Response("", { status: 503 });
      return successResponse({
        login: GITHUB_USERNAME,
        html_url: `https://github.com/${GITHUB_USERNAME}`,
        public_repos: 1,
        followers: 2,
        following: 3,
      });
    }
    if (url.pathname.endsWith("/repos")) {
      if (count === 1) throw new TypeError("temporary network failure");
      return successResponse([]);
    }
    return successResponse([]);
  };
  const retried = await fetchGitHubSnapshotFromApi({
    fetcher: retryFetch,
    wait: async (milliseconds) => {
      retryDelays.push(milliseconds);
    },
  });
  assert.equal(retried.ok, true);
  assert.equal(requestCounts.get(`/users/${GITHUB_USERNAME}`), 2);
  assert.equal(requestCounts.get(`/users/${GITHUB_USERNAME}/repos`), 2);
  assert.equal(requestCounts.get(`/users/${GITHUB_USERNAME}/events/public`), 1);
  assert.deepEqual(retryDelays, [600, 600]);

  // Rate limits fail fast without retry.
  let rateLimitRequests = 0;
  const rateLimitDelays: number[] = [];
  const rateLimited = await fetchGitHubSnapshotFromApi({
    fetcher: async () => {
      rateLimitRequests += 1;
      return new Response(JSON.stringify({ message: "API rate limit exceeded" }), {
        status: 403,
      });
    },
    wait: async (milliseconds) => {
      rateLimitDelays.push(milliseconds);
    },
  });
  assert.deepEqual(rateLimited, { ok: false, reason: "rate_limit" });
  assert.equal(rateLimitRequests, 3);
  assert.deepEqual(rateLimitDelays, []);

  const unavailableFromSync = await resolveGitHubSnapshot({
    fetchLive: async () => ({ ok: false, reason: "rate_limit" }),
    readStored: async () => null,
  });
  assert.equal(unavailableFromSync.status, "unavailable");
  assert.equal(unavailableFromSync.fallbackReason, "rate_limit");

  // Admin GitHub sync route enforces auth + Next 16 2-arg revalidateTag
  const syncRouteSrc = fs.readFileSync(
    path.join(repoRoot, "src/app/api/admin/github/sync/route.ts"),
    "utf8"
  );
  assert.equal(syncRouteSrc.includes("requireOwnerSession()"), true);
  assert.equal(
    syncRouteSrc.includes('revalidateTag("github-sync", { expire: 0 })'),
    true
  );
  assert.equal(syncRouteSrc.includes("fetchGitHubSnapshotUncached()"), true);
  const telemetrySrc = fs.readFileSync(
    path.join(repoRoot, "src/components/admin/telemetry-dashboard.tsx"),
    "utf8"
  );
  assert.equal(telemetrySrc.includes("timeoutMs: 35_000"), true);
});

test("Audit Pass 3: surface image fallbacks, safe video providers, upload limits, and localized live portfolio metrics", () => {
  const imageConfig = siteConfigDraftSchema.parse({
    ...VERIFIED_SITE_CONFIG,
    identity: {
      ...VERIFIED_SITE_CONFIG.identity,
      avatarUrl: "https://cdn.example.test/avatar.webp",
      mediaSlots: {
        navbarAvatarUrl: "https://cdn.example.test/navbar.webp",
      },
    },
    seo: {
      ...VERIFIED_SITE_CONFIG.seo,
      ogImageUrl: "https://cdn.example.test/legacy-og.webp",
    },
  });
  assert.equal(
    resolveSurfaceImageUrl(imageConfig, "navbarAvatarUrl"),
    "https://cdn.example.test/navbar.webp"
  );
  assert.equal(
    resolveSurfaceImageUrl(imageConfig, "storyPortraitUrl"),
    "https://cdn.example.test/avatar.webp"
  );
  assert.equal(
    resolveSurfaceImageUrl(imageConfig, "ogBannerUrl"),
    "https://cdn.example.test/legacy-og.webp"
  );

  assert.equal(
    videoPresignSchema.safeParse({
      filename: "demo.mp4",
      mimeType: "video/mp4",
      sizeBytes: MAX_VIDEO_SIZE_BYTES,
    }).success,
    true
  );
  assert.equal(
    videoPresignSchema.safeParse({
      filename: "too-large.mp4",
      mimeType: "video/mp4",
      sizeBytes: MAX_VIDEO_SIZE_BYTES + 1,
    }).success,
    false
  );
  assert.equal(
    videoPresignSchema.safeParse({
      filename: "invalid.bin",
      mimeType: "application/octet-stream",
      sizeBytes: 1024,
    }).success,
    false
  );

  assert.deepEqual(
    parseExternalVideoUrl("https://youtu.be/abc123XYZ_0"),
    {
      provider: "youtube",
      embedUrl: "https://www.youtube-nocookie.com/embed/abc123XYZ_0",
    }
  );
  assert.deepEqual(parseExternalVideoUrl("https://vimeo.com/12345678"), {
    provider: "vimeo",
    embedUrl: "https://player.vimeo.com/video/12345678",
  });
  assert.equal(
    parseExternalVideoUrl("https://drive.google.com/file/d/abc123XYZ_012345/preview")?.provider,
    "google-drive"
  );
  assert.equal(parseExternalVideoUrl("http://youtu.be/abc123XYZ_0"), null);
  assert.equal(parseExternalVideoUrl("https://video.example.test/watch/abc123"), null);
  assert.equal(parseExternalVideoUrl("javascript:alert(1)"), null);
  const normalizedExternal = normalizeVideoShowcaseInput({
    slug: "safe-demo",
    title: "Safe demo",
    caption: "External video validation",
    sourceType: "EXTERNAL",
    videoUrl: "https://youtu.be/abc123XYZ_0",
    r2Key: "videos/old.mp4",
    mimeType: "video/mp4",
    sizeBytes: 2048,
  });
  assert.equal(
    normalizedExternal.videoUrl,
    "https://www.youtube-nocookie.com/embed/abc123XYZ_0"
  );
  assert.equal(normalizedExternal.r2Key, null);
  assert.equal(normalizedExternal.mimeType, null);

  const counts = calculatePortfolioCounts({
    projects: [
      { featured: true, isPublished: true },
      { featured: false, isPublished: true },
      { featured: true, isPublished: false },
    ],
    activeVentures: 3,
    publishedFieldNotes: 6,
    verifiedCredentials: 4,
    totalVisitors: 2318,
  });
  assert.deepEqual(counts, {
    featuredSystems: 1,
    totalBuilds: 2,
    activeVentures: 3,
    publishedFieldNotes: 6,
    verifiedCredentials: 4,
    totalVisitors: 2318,
  });
  assert.equal(bengaliDigits(2318), "২৩১৮");

  const dynamicConfig = applyDynamicHeroMetrics(VERIFIED_SITE_CONFIG, {
    ...counts,
    featuredSystems: 2,
    totalBuilds: 4,
  });
  assert.equal(dynamicConfig.hero.metrics.length, 3);
  assert.equal(dynamicConfig.hero.metrics[2]?.value, "2 Flagship");
  assert.equal(dynamicConfig.hero.metrics[2]?.valueBn, "২টি ফ্ল্যাগশিপ");
  assert.equal(dynamicConfig.hero.metrics[2]?.detail, "4 Total Builds");
  assert.equal(dynamicConfig.hero.metrics[2]?.detailBn, "মোট ৪টি বিল্ড");
  assert.deepEqual(
    experiencePatchSchema.parse({ layersTouched: [] }).layersTouched,
    []
  );
});

test("Control Plane branding appears once and the overview traffic card stays focused", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const root = process.cwd();
  const sidebar = fs.readFileSync(
    path.join(root, "src/components/admin/admin-sidebar.tsx"),
    "utf8"
  );
  const topbar = fs.readFileSync(
    path.join(root, "src/components/admin/top-publish-bar.tsx"),
    "utf8"
  );
  const overview = fs.readFileSync(
    path.join(root, "src/components/admin/overview-dashboard.tsx"),
    "utf8"
  );
  const shell = fs.readFileSync(
    path.join(root, "src/components/admin/admin-shell.tsx"),
    "utf8"
  );
  const { EN_MESSAGES, BN_MESSAGES } = await import("../src/lib/i18n/messages");
  const { getAdminCopy } = await import("../src/lib/i18n/admin-copy");

  assert.equal(EN_MESSAGES.admin.workspace, "Control Plane");
  assert.equal(BN_MESSAGES.admin.workspace, "কন্ট্রোল প্ল্যান");
  assert.equal((sidebar.match(/messages\.admin\.workspace/g) ?? []).length, 1);
  assert.equal(topbar.includes("messages.admin.workspace"), false);
  assert.equal(overview.includes("overview.fullTelemetry"), false);
  assert.equal(overview.includes("Full telemetry"), false);
  assert.equal(overview.includes("overview.title"), true);
  assert.equal(EN_MESSAGES.admin.overview.title, "Command Overview");
  assert.equal(shell.includes("admin-scroll"), true);
  assert.equal(shell.includes("[scrollbar-gutter:stable]"), false);
  assert.equal(
    getAdminCopy("Projects & Case Studies", "bn"),
    "প্রজেক্ট ও কেস স্টাডি"
  );
  assert.equal(getAdminCopy("Project Title", "bn"), "প্রজেক্টের শিরোনাম");
  assert.equal(getAdminCopy("New Project", "bn"), "নতুন প্রজেক্ট");
  assert.equal(getAdminCopy("Add Video Demo", "bn"), "ভিডিও ডেমো যোগ করুন");
  assert.equal(getAdminCopy("TRAVEL SAAS PLATFORM", "bn"), "ট্রাভেল SaaS প্ল্যাটফর্ম");
  assert.equal(getAdminCopy("Move Fly With Safety up", "bn"), "Fly With Safety উপরে নিন");
  assert.equal(getAdminCopy("Delete “Fly With Safety”?", "bn"), "“Fly With Safety” মুছে ফেলবেন?");
});
