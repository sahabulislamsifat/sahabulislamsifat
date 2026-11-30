import assert from "node:assert/strict";
import test from "node:test";
import {
  aggregateTopRoutes,
  buildTrafficBuckets,
  countUniquePaths,
  getDhakaStartOfTodayUtc,
} from "@/lib/admin-analytics";
import { computeSiteConfigDiff } from "@/lib/admin-diff";
import {
  capabilityPatchSchema,
  experiencePatchSchema,
  mediaAltTextSchema,
  nowEntryPatchSchema,
  profileLinkPatchSchema,
  projectPatchSchema,
  siteConfigDraftSchema,
  siteConfigPatchSchema,
  storyChapterPatchSchema,
  totpManageActionSchema,
  trafficRangeSchema,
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
