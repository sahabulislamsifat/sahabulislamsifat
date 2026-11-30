import { z } from "zod";

export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/webp",
  "image/png",
  "image/jpeg",
  "image/avif",
  "image/svg+xml",
] as const;

export type AllowedMediaMimeType = (typeof ALLOWED_MEDIA_MIME_TYPES)[number];

export const MAX_MEDIA_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const httpUrlSchema = z
  .url()
  .refine((val) => /^https?:\/\//i.test(val), {
    message: "URL must use http or https protocol.",
  });

export const presignMediaSchema = z
  .object({
    filename: z.string().trim().min(1).max(180),
    mimeType: z.enum(ALLOWED_MEDIA_MIME_TYPES),
    sizeBytes: z.number().int().positive().max(MAX_MEDIA_SIZE_BYTES),
  })
  .strict();

export const confirmMediaSchema = z
  .object({
    key: z
      .string()
      .trim()
      .min(1)
      .max(300)
      .refine((key) => key.startsWith("media/") && !key.includes(".."), {
        message: "Invalid R2 media object key.",
      }),
    url: httpUrlSchema,
    filename: z.string().trim().min(1).max(180),
    mimeType: z.enum(ALLOWED_MEDIA_MIME_TYPES),
    sizeBytes: z.number().int().positive().max(MAX_MEDIA_SIZE_BYTES),
    width: z.number().int().positive().max(16384).nullable().optional(),
    height: z.number().int().positive().max(16384).nullable().optional(),
    altText: z.string().trim().max(240).nullable().optional(),
  })
  .strict();

export const totpCodeSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter a valid 6-digit authentication code."),
  })
  .strict();

export const stackLayerSchema = z
  .object({
    index: z.string().trim().min(1).max(8),
    title: z.string().trim().min(1).max(60),
    role: z.string().trim().min(1).max(140),
    stack: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
    trace: z.array(z.string().trim().min(1).max(140)).min(1).max(6),
  })
  .strict();

export const siteConfigDraftSchema = z
  .object({
    identity: z
      .object({
        fullName: z.string().trim().min(1).max(100),
        handle: z.string().trim().min(1).max(60),
        monogram: z.string().trim().min(1).max(4),
        title: z.string().trim().min(1).max(120),
        location: z.string().trim().min(1).max(80),
        timezone: z.string().trim().min(1).max(40),
        avatarUrl: httpUrlSchema.nullable().optional(),
        philosophy: z.string().trim().min(1).max(320),
        statusLabel: z.string().trim().min(1).max(80),
      })
      .strict(),
    seo: z
      .object({
        siteUrl: httpUrlSchema,
        title: z.string().trim().min(1).max(100),
        description: z.string().trim().min(1).max(240),
        ogImageUrl: httpUrlSchema.nullable().optional(),
      })
      .strict(),
    hero: z
      .object({
        headline: z.string().trim().min(1).max(160),
        subheadline: z.string().trim().min(1).max(360),
        primaryCtaLabel: z.string().trim().min(1).max(40),
        secondaryCtaLabel: z.string().trim().min(1).max(40),
      })
      .strict(),
    stackLayers: z.array(stackLayerSchema).length(6),
    contact: z
      .object({
        email: z.email(),
        availabilityNote: z.string().trim().min(1).max(200),
      })
      .strict(),
    resumeMeta: z
      .object({
        headline: z.string().trim().min(1).max(120),
        summary: z.string().trim().min(1).max(600),
      })
      .strict(),
  })
  .strict();

export const projectCategorySchema = z.enum([
  "FULL_STACK",
  "INTERACTIVE_3D",
  "AGENCY",
]);

export const previewVariantSchema = z.enum([
  "booking",
  "sneaker3d",
  "agency",
  "marketplace",
  "bidding",
]);

export const projectSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens."),
    title: z.string().trim().min(1).max(120),
    tagline: z.string().trim().min(1).max(200),
    overview: z.string().trim().min(1).max(800),
    role: z.string().trim().min(1).max(140),
    category: projectCategorySchema,
    statusLabel: z.string().trim().min(1).max(60),
    previewVariant: previewVariantSchema,
    liveUrl: httpUrlSchema.nullable().optional(),
    repoUrl: httpUrlSchema.nullable().optional(),
    techStack: z.array(z.string().trim().min(1).max(50)).min(1).max(24),
    layersTouched: z.array(z.string().trim().min(1).max(40)).min(1).max(6),
    caseStudyMd: z.string().trim().min(1).max(20000),
    featured: z.boolean(),
    isPublished: z.boolean(),
    sortOrder: z.number().int().min(0).max(999),
    coverMediaId: z.string().trim().min(1).nullable().optional(),
  })
  .strict();

export const experienceSchema = z
  .object({
    organization: z.string().trim().min(1).max(120),
    role: z.string().trim().min(1).max(120),
    location: z.string().trim().max(100).nullable().optional(),
    periodLabel: z.string().trim().min(1).max(60),
    summary: z.string().trim().min(1).max(600),
    highlights: z.array(z.string().trim().min(1).max(300)).min(1).max(10),
    techStack: z.array(z.string().trim().min(1).max(50)).min(1).max(20),
    layersTouched: z.array(z.string().trim().min(1).max(40)).min(1).max(6),
    isCurrent: z.boolean(),
    showOnResume: z.boolean(),
    sortOrder: z.number().int().min(0).max(999),
  })
  .strict();

export const skillTierSchema = z.enum([
  "CORE_STACK",
  "PROJECT_EXPERIENCE",
  "CURRENTLY_EXPLORING",
]);

export const capabilitySchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    tier: skillTierSchema,
    category: z.string().trim().min(1).max(60),
    sortOrder: z.number().int().min(0).max(999),
  })
  .strict();

export const storyChapterSchema = z
  .object({
    chapterNumber: z.number().int().min(1).max(4),
    eyebrow: z.string().trim().min(1).max(60),
    title: z.string().trim().min(1).max(120),
    bodyMd: z.string().trim().min(1).max(10000),
    takeawayLabel: z.string().trim().min(1).max(60),
    takeawayQuote: z.string().trim().min(1).max(400),
  })
  .strict();

export const nowEntrySchema = z
  .object({
    bucket: z.enum(["Building", "Exploring", "Growing"]),
    title: z.string().trim().min(1).max(120),
    detail: z.string().trim().min(1).max(400),
    sortOrder: z.number().int().min(0).max(999),
  })
  .strict();

const profileHrefSchema = z
  .string()
  .trim()
  .refine(
    (val) => /^https?:\/\//i.test(val) || /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(val),
    { message: "Profile link URL must use http(s) or mailto." }
  );

export const profileLinkSchema = z
  .object({
    label: z.string().trim().min(1).max(60),
    handle: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(200),
    url: profileHrefSchema,
    category: z.enum(["Work", "Social"]),
    iconKey: z.enum(["github", "linkedin", "facebook", "globe", "mail"]),
    featured: z.boolean(),
    sortOrder: z.number().int().min(0).max(999),
  })
  .strict();

export type PresignMediaInput = z.infer<typeof presignMediaSchema>;
export type ConfirmMediaInput = z.infer<typeof confirmMediaSchema>;
export type SiteConfigPayload = z.infer<typeof siteConfigDraftSchema>;

export function parseSiteConfigPayload(raw: unknown): SiteConfigPayload {
  const parsed = siteConfigDraftSchema.parse(raw);

  try {
    const parsedUrl = new URL(parsed.seo.siteUrl);
    if (parsedUrl.hostname.toLowerCase().endsWith(".web.app")) {
      const normalizedUrl =
        process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
        "https://sahabulislamsifat.vercel.app";
      return {
        ...parsed,
        seo: {
          ...parsed.seo,
          siteUrl: normalizedUrl,
        },
      };
    }
  } catch {
    // Keep validated value if URL parsing fails
  }

  return parsed;
}
export type ProjectInput = z.infer<typeof projectSchema>;
export type ExperienceInput = z.infer<typeof experienceSchema>;
export type CapabilityInput = z.infer<typeof capabilitySchema>;
export type StoryChapterInput = z.infer<typeof storyChapterSchema>;
export type NowEntryInput = z.infer<typeof nowEntrySchema>;
export type ProfileLinkInput = z.infer<typeof profileLinkSchema>;

export const trackDeviceSchema = z.enum(["desktop", "mobile"]);

export const trackPageViewSchema = z
  .object({
    path: z
      .string()
      .trim()
      .min(1)
      .max(240)
      .refine((p) => p.startsWith("/") && !p.startsWith("//"), {
        message: "Path must be a clean internal route starting with /.",
      })
      .refine((p) => !p.includes("?") && !p.includes("#"), {
        message: "Path must not contain query parameters or fragments.",
      })
      .refine(
        (p) =>
          p !== "/admin" &&
          !p.startsWith("/admin/") &&
          p !== "/api" &&
          !p.startsWith("/api/") &&
          !p.startsWith("/_next/"),
        {
          message: "Telemetry path is restricted to public portfolio routes.",
        }
      ),
    referrer: z.string().trim().max(500).nullable().optional(),
    device: trackDeviceSchema.optional(),
  })
  .strict();

export type TrackPageViewInput = z.infer<typeof trackPageViewSchema>;

export const siteConfigPatchSchema = siteConfigDraftSchema.partial().strict();

export const mediaAltTextSchema = z
  .object({
    altText: z.string().trim().max(240).nullable(),
  })
  .strict();

export const trafficRangeSchema = z.enum(["24h", "7d", "30d"]);

export const projectPatchSchema = projectSchema.partial().strict();
export const experiencePatchSchema = experienceSchema.partial().strict();
export const capabilityPatchSchema = capabilitySchema.partial().strict();
export const storyChapterPatchSchema = storyChapterSchema.partial().strict();
export const nowEntryPatchSchema = nowEntrySchema.partial().strict();
export const profileLinkPatchSchema = profileLinkSchema.partial().strict();

export const totpManageActionSchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("setup"),
    })
    .strict(),
  z
    .object({
      action: z.literal("enable"),
      secret: z.string().trim().min(16).max(64),
      setupToken: z.string().trim().min(16).max(128),
      code: z
        .string()
        .trim()
        .regex(/^\d{6}$/, "Enter a valid 6-digit authenticator code."),
    })
    .strict(),
  z
    .object({
      action: z.literal("disable"),
      code: z
        .string()
        .trim()
        .regex(/^\d{6}$/, "Enter your current 6-digit code to disable 2FA."),
    })
    .strict(),
]);

export type SiteConfigPatchInput = z.infer<typeof siteConfigPatchSchema>;
export type TrafficRangeInput = z.infer<typeof trafficRangeSchema>;
export type TotpManageActionInput = z.infer<typeof totpManageActionSchema>;
