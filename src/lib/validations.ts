import { z } from "zod";
import { isSafeImageUrl } from "@/lib/image-url";
import { validateSafeCertificateUrl } from "@/lib/drive";

export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/webp",
  "image/png",
  "image/jpeg",
  "image/avif",
  "image/svg+xml",
] as const;

export type AllowedMediaMimeType = (typeof ALLOWED_MEDIA_MIME_TYPES)[number];

export const MAX_MEDIA_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (presigned PUT)
export const MAX_SERVER_MEDIA_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel proxy upload safety)
export const MAX_VIDEO_SIZE_BYTES = 100 * 1024 * 1024;
export const VIDEO_MIME_TYPES = ["video/mp4", "video/webm"] as const;

const httpUrlSchema = z
  .url()
  .refine((val) => /^https?:\/\//i.test(val), {
    message: "URL must use http or https protocol.",
  });

const avatarUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(400)
  .refine(
    (val) =>
      /^https?:\/\//i.test(val) ||
      (/^\/images\/[a-zA-Z0-9._/-]+$/.test(val) && !val.includes("..")),
    {
      message:
        "Avatar URL must use http/https or a local /images/... asset path.",
    }
  );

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

export const serverUploadMediaSchema = z
  .object({
    filename: z.string().trim().min(1).max(180),
    mimeType: z.enum(ALLOWED_MEDIA_MIME_TYPES),
    sizeBytes: z
      .number()
      .int()
      .positive()
      .max(
        MAX_SERVER_MEDIA_SIZE_BYTES,
        "Server-proxied upload must be at most 4 MB to fit Vercel request limits."
      ),
    width: z.number().int().positive().max(16384).nullable().optional(),
    height: z.number().int().positive().max(16384).nullable().optional(),
    altText: z.string().trim().max(240).nullable().optional(),
  })
  .strict();

export function validateServerUploadMetadata(raw: unknown) {
  return serverUploadMediaSchema.safeParse(raw);
}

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
    titleBn: z.string().trim().max(90).nullable().optional(),
    role: z.string().trim().min(1).max(140),
    roleBn: z.string().trim().max(220).nullable().optional(),
    stack: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
    trace: z.array(z.string().trim().min(1).max(140)).min(1).max(6),
    traceBn: z.array(z.string().trim().min(1).max(180)).max(6).nullable().optional(),
  })
  .strict();

export const quoteBandSchema = z
  .object({
    quote: z.string().trim().min(1).max(360),
    quoteBn: z.string().trim().max(480).nullable().optional(),
    author: z.string().trim().min(1).max(100),
    role: z.string().trim().min(1).max(120),
    roleBn: z.string().trim().max(160).nullable().optional(),
    context: z.string().trim().max(160).optional(),
    contextBn: z.string().trim().max(200).nullable().optional(),
    enabled: z.boolean(),
  })
  .strict();

export const DEFAULT_QUOTE_BAND_FALLBACK = {
  quote:
    "A positive spirit, learning from life, creating with purpose, and growing through every experience.",
  author: "Sahabul Islam Sifat",
  role: "AI-First Full-Stack Web, App & Software Developer",
  context: "Operating Philosophy · Dhaka, Bangladesh",
  enabled: true,
} as const;

export const heroMetricSchema = z
  .object({
    label: z.string().trim().min(1).max(40),
    labelBn: z.string().trim().max(60).nullable().optional(),
    value: z.string().trim().min(1).max(40),
    valueBn: z.string().trim().max(60).nullable().optional(),
    detail: z.string().trim().max(60).optional().default(""),
    detailBn: z.string().trim().max(90).nullable().optional(),
  })
  .strict();

export const mediaSlotsSchema = z
  .object({
    navbarAvatarUrl: avatarUrlSchema.nullable().optional().default(null),
    storyPortraitUrl: avatarUrlSchema.nullable().optional().default(null),
    resumePortraitUrl: avatarUrlSchema.nullable().optional().default(null),
    linksPortraitUrl: avatarUrlSchema.nullable().optional().default(null),
    ogBannerUrl: httpUrlSchema.nullable().optional().default(null),
  })
  .strict();

export const DEFAULT_MEDIA_SLOTS = {
  navbarAvatarUrl: null,
  storyPortraitUrl: null,
  resumePortraitUrl: null,
  linksPortraitUrl: null,
  ogBannerUrl: null,
} as const;

export const videoShowcaseSchema = z
  .object({
    slug: z.string().trim().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().trim().min(1).max(140),
    titleBn: z.string().trim().max(180).nullable().optional(),
    caption: z.string().trim().min(1).max(2000),
    captionBn: z.string().trim().max(2400).nullable().optional(),
    category: z.string().trim().min(1).max(80).default("Product Demo"),
    categoryBn: z.string().trim().max(120).nullable().optional(),
    sourceType: z.enum(["R2", "EXTERNAL"]).default("R2"),
    videoUrl: httpUrlSchema,
    r2Key: z.string().trim().max(300).nullable().optional(),
    mimeType: z.enum(VIDEO_MIME_TYPES).nullable().optional(),
    sizeBytes: z.number().int().positive().max(MAX_VIDEO_SIZE_BYTES).nullable().optional(),
    durationLabel: z.string().trim().max(24).nullable().optional(),
    posterMediaId: z.string().trim().max(80).nullable().optional(),
    posterUrl: httpUrlSchema.nullable().optional(),
    projectSlug: z.string().trim().max(100).nullable().optional(),
    showOnProjectCaseStudy: z.boolean().default(true),
    showOnWorkDemos: z.boolean().default(true),
    showOnStory: z.boolean().default(false),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isVisible: z.boolean().default(true),
  })
  .strict();

export const videoPresignSchema = z
  .object({
    filename: z.string().trim().min(1).max(180),
    mimeType: z.enum(VIDEO_MIME_TYPES),
    sizeBytes: z.number().int().positive().max(MAX_VIDEO_SIZE_BYTES),
  })
  .strict();

export const videoShowcasePatchSchema = videoShowcaseSchema.partial().strict();

export const DEFAULT_HERO_METRICS = [
  {
    label: "Career Foundation",
    labelBn: "ক্যারিয়ারের সূচনা",
    value: "Since Dec 2015",
    valueBn: "ডিসেম্বর ২০১৫ থেকে",
    detail: "Computer Operator & Office Executive",
    detailBn: "কম্পিউটার অপারেটর ও অফিস এক্সিকিউটিভ",
  },
  {
    label: "IT & Software Development",
    labelBn: "আইটি ও সফটওয়্যার ডেভ",
    value: "Since 2024",
    valueBn: "২০২৪ থেকে",
    detail: "Full-Stack, 3D & AI-First",
    detailBn: "ফুল-স্ট্যাক, ৩ডি ও এআই-ফার্স্ট",
  },
  {
    label: "Production Systems",
    labelBn: "প্রোডাকশন সিস্টেম",
    value: "Live count",
    valueBn: "লাইভ গণনা",
    detail: "Published PostgreSQL projects",
    detailBn: "প্রকাশিত PostgreSQL প্রজেক্ট",
  },
];

export const ventureEmblemSchema = z.enum([
  "travel",
  "agency",
  "independent",
  "product",
  "software",
]);

export const ventureCardSchema = z
  .object({
    id: z.string().trim().min(1).max(60),
    name: z.string().trim().min(1).max(100),
    nameBn: z.string().trim().max(140).nullable().optional(),
    role: z.string().trim().min(1).max(120),
    roleBn: z.string().trim().max(160).nullable().optional(),
    period: z.string().trim().min(1).max(60),
    periodBn: z.string().trim().max(90).nullable().optional(),
    summary: z.string().trim().min(1).max(400),
    summaryBn: z.string().trim().max(520).nullable().optional(),
    tags: z.array(z.string().trim().min(1).max(40)).min(1).max(8),
    url: httpUrlSchema.nullable().optional().default(null),
    urlLabel: z.string().trim().min(1).max(80),
    urlLabelBn: z.string().trim().max(100).nullable().optional(),
    emblem: ventureEmblemSchema,
    sortOrder: z.number().int().min(0).max(99),
  })
  .strict();

export const DEFAULT_VENTURES = [
  {
    id: "fws",
    name: "Fly With Safety",
    role: "Partner & Technical Development Lead",
    period: "Aug 2025 – Present",
    summary:
      "Architected across Next.js, TypeScript, Express, Prisma, and PostgreSQL with 4-tier RBAC governance, TOTP MFA security, server-verified SSLCommerz webhooks, and Zero-CLS UI.",
    tags: ["4-Tier RBAC", "TOTP MFA", "SSLCommerz", "Zero-CLS"],
    url: "https://flywithsafety.com",
    urlLabel: "flywithsafety.com",
    emblem: "travel" as const,
    sortOrder: 1,
  },
  {
    id: "desitudio",
    name: "DeSitudio Agency",
    role: "Partner & Web Design & Development Lead",
    period: "Jun 2025 – Present",
    summary:
      "Co-leading multidisciplinary web design, frontend engineering, and our Express/TypeScript/Prisma/PostgreSQL inquiry backend alongside graphic design and video editing partners.",
    tags: ["Agency Platform", "Express + Prisma", "PostgreSQL", "UI Craft"],
    url: "https://desitudio.netlify.app",
    urlLabel: "desitudio.netlify.app",
    emblem: "agency" as const,
    sortOrder: 2,
  },
  {
    id: "independent",
    name: "IT & Independent Full-Stack Development",
    role: "Independent Full-Stack & Application Developer",
    period: "2024 – Present",
    summary:
      "Building full-stack web applications, multi-tenant SaaS products, and interactive 3D web experiences.",
    tags: ["Independent systems", "Multi-Tenant SaaS", "Three.js 3D", "Edge Delivery"],
    url: null,
    urlLabel: "What I am building now",
    emblem: "independent" as const,
    sortOrder: 3,
  },
];

export const globalHubSchema = z
  .object({
    id: z.string().trim().min(1).max(40),
    city: z.string().trim().min(1).max(60),
    cityBn: z.string().trim().max(80).nullable().optional(),
    timezone: z.string().trim().min(1).max(32),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  })
  .strict();

export const globalPresenceSchema = z
  .object({
    baseCity: z.string().trim().min(1).max(60),
    baseCityBn: z.string().trim().max(80).nullable().optional(),
    baseCountry: z.string().trim().min(1).max(60),
    baseCountryBn: z.string().trim().max(80).nullable().optional(),
    timezoneLabel: z.string().trim().min(1).max(40),
    coordinatesLabel: z.string().trim().min(1).max(60),
    baseLat: z.number().min(-90).max(90),
    baseLng: z.number().min(-180).max(180),
    availabilityBadge: z.string().trim().min(1).max(40),
    availabilityBadgeBn: z.string().trim().max(60).nullable().optional(),
    subtitle: z.string().trim().min(1).max(100),
    subtitleBn: z.string().trim().max(140).nullable().optional(),
    summary: z.string().trim().min(1).max(240),
    summaryBn: z.string().trim().max(320).nullable().optional(),
    hubs: z.array(globalHubSchema).min(1).max(8),
  })
  .strict();

export const DEFAULT_GLOBAL_PRESENCE = {
  baseCity: "Dhaka",
  baseCountry: "Bangladesh",
  timezoneLabel: "GMT+6",
  coordinatesLabel: "23.8103° N · 90.4125° E",
  baseLat: 23.8103,
  baseLng: 90.4125,
  availabilityBadge: "Remote Ready",
  subtitle: "Building from Dhaka, collaborating worldwide",
  summary:
    "The map traces collaboration routes from Dhaka to London, New York, and Singapore.",
  summaryBn:
    "ঢাকা থেকে লন্ডন, নিউইয়র্ক ও সিঙ্গাপুরের সঙ্গে কাজের সংযোগ এই মানচিত্রে দেখানো হয়েছে।",
  hubs: [
    { id: "eu", city: "London", timezone: "GMT+0", lat: 51.5, lng: -0.12 },
    { id: "us", city: "New York", timezone: "EST", lat: 40.71, lng: -74.0 },
    { id: "apac", city: "Singapore", timezone: "SGT", lat: 1.35, lng: 103.82 },
  ],
};

export const educationItemSchema = z
  .object({
    id: z.string().trim().min(1).max(60),
    degree: z.string().trim().min(1).max(120),
    degreeBn: z.string().trim().max(160).nullable().optional().default(null),
    field: z.string().trim().min(1).max(120),
    fieldBn: z.string().trim().max(160).nullable().optional(),
    institution: z.string().trim().min(1).max(160),
    institutionBn: z.string().trim().max(200).nullable().optional().default(null),
    institutionUrl: httpUrlSchema.nullable().optional().default(null),
    period: z.string().trim().min(1).max(80),
    periodBn: z.string().trim().max(100).nullable().optional(),
    result: z.string().trim().min(1).max(80),
    resultBn: z.string().trim().max(100).nullable().optional(),
    status: z.string().trim().min(1).max(80),
    statusBn: z.string().trim().max(100).nullable().optional(),
    sortOrder: z.number().int().min(0).max(99),
  })
  .strict();

export const teachingSummarySchema = z
  .object({
    role: z.string().trim().min(1).max(120),
    roleBn: z.string().trim().max(160).nullable().optional(),
    period: z.string().trim().min(1).max(60),
    periodBn: z.string().trim().max(90).nullable().optional(),
    summary: z.string().trim().min(1).max(400),
    summaryBn: z.string().trim().max(520).nullable().optional(),
  })
  .strict();

export const communityItemSchema = z
  .object({
    id: z.string().trim().min(1).max(60),
    organization: z.string().trim().min(1).max(160),
    organizationBn: z.string().trim().max(200).nullable().optional(),
    role: z.string().trim().min(1).max(120),
    roleBn: z.string().trim().max(160).nullable().optional(),
    context: z.string().trim().min(1).max(160),
    contextBn: z.string().trim().max(200).nullable().optional(),
    period: z.string().trim().min(1).max(60),
    periodBn: z.string().trim().max(90).nullable().optional(),
    summary: z.string().trim().min(1).max(320),
    summaryBn: z.string().trim().max(420).nullable().optional(),
  })
  .strict();

export const biographyLanguageSchema = z
  .object({
    name: z.string().trim().min(1).max(40),
    nameBn: z.string().trim().max(60).nullable().optional(),
    level: z.string().trim().min(1).max(40),
    levelBn: z.string().trim().max(60).nullable().optional(),
  })
  .strict();

export const biographyRootsSchema = z
  .object({
    hometown: z.string().trim().min(1).max(120),
    hometownBn: z.string().trim().max(160).nullable().optional(),
    currentBase: z.string().trim().min(1).max(120),
    currentBaseBn: z.string().trim().max(160).nullable().optional(),
    nationality: z.string().trim().min(1).max(60),
    nationalityBn: z.string().trim().max(80).nullable().optional(),
    languages: z.array(biographyLanguageSchema).min(1).max(10),
    interests: z.array(z.string().trim().min(1).max(60)).min(1).max(20),
    interestsBn: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
    softSkills: z.array(z.string().trim().min(1).max(80)).min(1).max(20),
    softSkillsBn: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  })
  .strict();

export const biographySchema = z
  .object({
    education: z.array(educationItemSchema).min(1).max(10),
    teaching: teachingSummarySchema,
    community: z.array(communityItemSchema).min(1).max(10),
    roots: biographyRootsSchema,
  })
  .strict();

export const DEFAULT_BIOGRAPHY = {
  education: [
    {
      id: "edu-dcu",
      degree: "BBA in Management",
      degreeBn: "বিবিএ (ম্যানেজমেন্ট)",
      field: "Management",
      institution: "Dhaka Central University",
      institutionBn: "ঢাকা সেন্ট্রাল ইউনিভার্সিটি",
      institutionUrl: "https://dcu.ac.bd",
      period: "Ongoing",
      result: "Titumir Campus · Active Undergraduate",
      status: "Undergraduate Candidate",
      sortOrder: 1,
    },
    {
      id: "edu-dugc",
      degree: "HSC in Business Studies",
      degreeBn: "এইচএসসি (ব্যবসায় শিক্ষা)",
      field: "Business Studies",
      institution: "Dhaka Udyan Govt. College",
      institutionBn: "ঢাকা উদ্যান সরকারি কলেজ",
      institutionUrl: "https://www.dugc.edu.bd",
      period: "2022",
      result: "GPA 4.50 / 5.00",
      status: "Completed",
      sortOrder: 2,
    },
    {
      id: "edu-ssc",
      degree: "SSC in Business Studies",
      degreeBn: "এসএসসি (ব্যবসায় শিক্ষা)",
      field: "Business Studies",
      institution: "Dhaka Board",
      institutionBn: "ঢাকা বোর্ড",
      institutionUrl: null,
      period: "2020",
      result: "GPA 3.78 / 5.00",
      status: "Completed",
      sortOrder: 3,
    },
  ],
  teaching: {
    role: "Educator & Instructor",
    period: "2021 – Present",
    summary:
      "Teaching, communication, and presentation experience across private schools and coaching centers.",
  },
  community: [
    {
      id: "comm-badhon",
      organization: "BADHON — Voluntary Blood Donors' Organization",
      role: "Active Member & Coordinator",
      context: "Dhaka Central University",
      period: "Campus Chapter",
      summary:
        "Volunteering in campus blood donation drives, donor mobilization, and social welfare initiatives.",
    },
  ],
  roots: {
    hometown: "Mithapukur, Rangpur, Bangladesh",
    currentBase: "Dhaka, Bangladesh",
    nationality: "Bangladeshi",
    languages: [
      { name: "Bangla", level: "Native" },
      { name: "English", level: "Fluent" },
    ],
    interests: [
      "Debating",
      "Public Speaking",
      "Reading",
      "Sports",
      "Social Interaction",
      "Music",
    ],
    softSkills: [
      "Interpersonal Communication",
      "Documentation",
      "Analytical Problem-Solving",
      "Team Collaboration",
    ],
  },
};

export const bilingualOverridesSchema = z
  .object({
    seoTitleBn: z.string().trim().max(180).nullable().optional().default(null),
    seoDescriptionBn: z.string().trim().max(320).nullable().optional().default(null),
    identityLocationBn: z.string().trim().max(120).nullable().optional().default(null),
    heroEyebrowBn: z.string().trim().max(120).nullable().optional().default(null),
    heroHeadlineBn: z.string().trim().max(200).nullable().optional().default(null),
    heroSubheadlineBn: z.string().trim().max(400).nullable().optional().default(null),
    heroPrimaryCtaBn: z.string().trim().max(60).nullable().optional().default(null),
    heroSecondaryCtaBn: z.string().trim().max(60).nullable().optional().default(null),
    identityTitleBn: z.string().trim().max(140).nullable().optional().default(null),
    identityPhilosophyBn: z.string().trim().max(360).nullable().optional().default(null),
    identityStatusBn: z.string().trim().max(100).nullable().optional().default(null),
    quoteTextBn: z.string().trim().max(400).nullable().optional().default(null),
    footerNoteBn: z.string().trim().max(240).nullable().optional().default(null),
  })
  .strict();

export const DEFAULT_BILINGUAL_OVERRIDES = {
  seoTitleBn: null,
  seoDescriptionBn: null,
  identityLocationBn: null,
  heroEyebrowBn: null,
  heroHeadlineBn: null,
  heroSubheadlineBn: null,
  heroPrimaryCtaBn: null,
  heroSecondaryCtaBn: null,
  identityTitleBn: null,
  identityPhilosophyBn: null,
  identityStatusBn: null,
  quoteTextBn: null,
  footerNoteBn: null,
};

export const siteConfigDraftSchema = z
  .object({
    identity: z
      .object({
        fullName: z.string().trim().min(1).max(100),
        handle: z.string().trim().min(1).max(60),
        terminalHandle: z
          .string()
          .trim()
          .min(1)
          .max(32)
          .regex(/^[a-z0-9-]+$/i, "Terminal handle must use letters, numbers, or hyphens.")
          .default("sifat"),
        monogram: z.string().trim().min(1).max(4),
        title: z.string().trim().min(1).max(120),
        location: z.string().trim().min(1).max(80),
        timezone: z.string().trim().min(1).max(40),
        avatarUrl: avatarUrlSchema.nullable().optional(),
        mediaSlots: mediaSlotsSchema.optional().default(DEFAULT_MEDIA_SLOTS),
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
        metrics: z
          .array(heroMetricSchema)
          .min(1)
          .max(6)
          .default(DEFAULT_HERO_METRICS),
      })
      .strict(),
    stackLayers: z.array(stackLayerSchema).length(6),
    quoteBand: quoteBandSchema.default(DEFAULT_QUOTE_BAND_FALLBACK),
    ventures: z.array(ventureCardSchema).min(1).max(8).default(DEFAULT_VENTURES),
    globalPresence: globalPresenceSchema.default(DEFAULT_GLOBAL_PRESENCE),
    biography: biographySchema.default(DEFAULT_BIOGRAPHY),
    bilingualOverrides: bilingualOverridesSchema.default(
      DEFAULT_BILINGUAL_OVERRIDES
    ),
    contact: z
      .object({
        email: z.email(),
        whatsappNumber: z.string().trim().min(6).max(24).default("+880 1571-527837"),
        whatsappUrl: z
          .url()
          .regex(/^https:\/\/wa\.me\/\d+$/u, "Use a WhatsApp wa.me link.")
          .default("https://wa.me/8801571527837"),
        availabilityNote: z.string().trim().min(1).max(200),
        availabilityNoteBn: z.string().trim().max(260).nullable().optional(),
      })
      .strict(),
    resumeMeta: z
      .object({
        headline: z.string().trim().min(1).max(120),
        headlineBn: z.string().trim().max(180).nullable().optional(),
        summary: z.string().trim().min(1).max(600),
        summaryBn: z.string().trim().max(800).nullable().optional(),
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

const projectBaseFields = {
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens."),
  title: z.string().trim().min(1).max(120),
  titleBn: z.string().trim().max(180).nullable().optional(),
  tagline: z.string().trim().min(1).max(200),
  taglineBn: z.string().trim().max(280).nullable().optional(),
  overview: z.string().trim().min(1).max(800),
  overviewBn: z.string().trim().max(1200).nullable().optional(),
  role: z.string().trim().min(1).max(140),
  roleBn: z.string().trim().max(200).nullable().optional(),
  category: projectCategorySchema,
  productType: z.string().trim().min(1).max(60).default("Web Application"),
  productTypeBn: z.string().trim().max(90).nullable().optional(),
  statusLabel: z.string().trim().min(1).max(60),
  statusLabelBn: z.string().trim().max(90).nullable().optional(),
  previewVariant: previewVariantSchema,
  liveUrl: httpUrlSchema.nullable().optional(),
  repoUrl: httpUrlSchema.nullable().optional(),
  techStack: z.array(z.string().trim().min(1).max(50)).min(1).max(24),
  layersTouched: z.array(z.string().trim().min(1).max(40)).min(1).max(6),
  caseStudyMd: z.string().trim().min(1).max(20000),
  caseStudyMdBn: z.string().trim().max(26000).nullable().optional(),
  featured: z.boolean(),
  showInMobileShowcase: z.boolean().default(false),
  isPublished: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
  coverImageUrl: z.preprocess(
    (value) => (value === "" ? null : value),
    z.string().trim().max(2048).refine(isSafeImageUrl, "Use an HTTPS image URL or a /images/... path.").nullable().optional()
  ),
  galleryUrls: z.array(
    z.string().trim().max(2048).refine(isSafeImageUrl, "Use HTTPS image URLs or /images/... paths.")
  ).max(20).default([]),
  coverMediaId: z.preprocess(
    (v) => (v === "" ? null : v),
    z.string().trim().min(1).nullable().optional()
  ),
};

export const projectSchema = z.object(projectBaseFields).strict();

const projectPatchBaseSchema = z
  .object({
    slug: projectBaseFields.slug,
    title: projectBaseFields.title,
    titleBn: projectBaseFields.titleBn,
    tagline: projectBaseFields.tagline,
    taglineBn: projectBaseFields.taglineBn,
    overview: projectBaseFields.overview,
    overviewBn: projectBaseFields.overviewBn,
    role: projectBaseFields.role,
    roleBn: projectBaseFields.roleBn,
    category: projectCategorySchema,
    productType: z.string().trim().min(1).max(60),
    productTypeBn: projectBaseFields.productTypeBn,
    statusLabel: projectBaseFields.statusLabel,
    statusLabelBn: projectBaseFields.statusLabelBn,
    previewVariant: previewVariantSchema,
    liveUrl: projectBaseFields.liveUrl,
    repoUrl: projectBaseFields.repoUrl,
    techStack: projectBaseFields.techStack,
    layersTouched: projectBaseFields.layersTouched,
    caseStudyMd: projectBaseFields.caseStudyMd,
    caseStudyMdBn: projectBaseFields.caseStudyMdBn,
    featured: z.boolean(),
    showInMobileShowcase: z.boolean(),
    isPublished: z.boolean(),
    sortOrder: projectBaseFields.sortOrder,
    coverImageUrl: projectBaseFields.coverImageUrl,
    galleryUrls: projectBaseFields.galleryUrls,
    coverMediaId: projectBaseFields.coverMediaId,
  })
  .strict();

export const experienceSchema = z
  .object({
    organization: z.string().trim().min(1).max(120),
    organizationBn: z.string().trim().max(180).nullable().optional(),
    role: z.string().trim().min(1).max(120),
    roleBn: z.string().trim().max(180).nullable().optional(),
    location: z.string().trim().max(100).nullable().optional(),
    locationBn: z.string().trim().max(140).nullable().optional(),
    periodLabel: z.string().trim().min(1).max(60),
    periodLabelBn: z.string().trim().max(90).nullable().optional(),
    summary: z.string().trim().min(1).max(600),
    summaryBn: z.string().trim().max(900).nullable().optional(),
    highlights: z.array(z.string().trim().min(1).max(300)).min(1).max(10),
    highlightsBn: z.array(z.string().trim().min(1).max(400)).max(10).optional(),
    techStack: z.array(z.string().trim().min(1).max(50)).min(1).max(20),
    layersTouched: z.array(z.string().trim().min(1).max(40)).max(6),
    isCurrent: z.boolean(),
    showOnResume: z.boolean(),
    sortOrder: z.number().int().min(0).max(999),
  })
  .strict();

export const SKILL_TRACK_ICON_KEYS = [
  "code",
  "sparkles",
  "box",
  "server",
  "layers",
  "cpu",
  "video",
  "palette",
  "smartphone",
  "globe",
] as const;

export const skillTrackIconSchema = z.enum(SKILL_TRACK_ICON_KEYS);

export const skillTrackSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9-]+$/, "Track slug must contain lowercase letters, numbers, or hyphens."),
    name: z.string().trim().min(1).max(100),
    nameBn: z.string().trim().max(140).nullable().optional(),
    description: z.string().trim().min(1).max(320),
    descriptionBn: z.string().trim().max(400).nullable().optional(),
    iconKey: skillTrackIconSchema.default("layers"),
    sortOrder: z.number().int().min(0).max(999),
    isVisible: z.boolean().default(true),
  })
  .strict();

export const skillTrackPatchSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9-]+$/, "Track slug must contain lowercase letters, numbers, or hyphens."),
    name: z.string().trim().min(1).max(100),
    nameBn: z.string().trim().max(140).nullable(),
    description: z.string().trim().min(1).max(320),
    descriptionBn: z.string().trim().max(400).nullable(),
    iconKey: skillTrackIconSchema,
    sortOrder: z.number().int().min(0).max(999),
    isVisible: z.boolean(),
  })
  .partial()
  .strict();

export const skillTierSchema = z.enum([
  "CORE_STACK",
  "PROJECT_EXPERIENCE",
  "CURRENTLY_EXPLORING",
]);

export const capabilitySchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    nameBn: z.string().trim().max(120).nullable().optional(),
    tier: skillTierSchema,
    category: z.string().trim().min(1).max(60),
    categoryBn: z.string().trim().max(90).nullable().optional(),
    summary: z.string().trim().max(400).nullable().optional(),
    summaryBn: z.string().trim().max(520).nullable().optional(),
    deliverables: z.array(z.string().trim().min(1).max(180)).max(12).optional(),
    deliverablesBn: z.array(z.string().trim().min(1).max(220)).max(12).optional(),
    sortOrder: z.number().int().min(0).max(999),
    trackId: z.preprocess(
      (v) => (v === "" ? null : v),
      z.string().trim().min(1).nullable().optional()
    ),
  })
  .strict();

export const certificateUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(validateSafeCertificateUrl, {
    message: "Certificate URL must use a valid https:// address.",
  });

export const certificateSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    titleBn: z.string().trim().max(220).nullable().optional(),
    issuer: z.string().trim().min(1).max(160),
    issuerBn: z.string().trim().max(220).nullable().optional(),
    issuedLabel: z.string().trim().min(1).max(60),
    issuedLabelBn: z.string().trim().max(90).nullable().optional(),
    category: z.string().trim().min(1).max(60),
    driveUrl: certificateUrlSchema,
    previewMediaId: z.preprocess(
      (v) => (v === "" ? null : v),
      z.string().trim().min(1).nullable().optional()
    ),
    summary: z.string().trim().max(400).nullable().optional(),
    summaryBn: z.string().trim().max(560).nullable().optional(),
    sortOrder: z.number().int().min(0).max(999),
    isVisible: z.boolean().default(true),
  })
  .strict();

export const certificatePatchSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    titleBn: z.string().trim().max(220).nullable(),
    issuer: z.string().trim().min(1).max(160),
    issuerBn: z.string().trim().max(220).nullable(),
    issuedLabel: z.string().trim().min(1).max(60),
    issuedLabelBn: z.string().trim().max(90).nullable(),
    category: z.string().trim().min(1).max(60),
    driveUrl: certificateUrlSchema,
    previewMediaId: z.preprocess(
      (v) => (v === "" ? null : v),
      z.string().trim().min(1).nullable()
    ),
    summary: z.string().trim().max(400).nullable(),
    summaryBn: z.string().trim().max(560).nullable(),
    sortOrder: z.number().int().min(0).max(999),
    isVisible: z.boolean(),
  })
  .partial()
  .strict();

export const storyChapterSchema = z
  .object({
    chapterNumber: z.number().int().min(1).max(4),
    eyebrow: z.string().trim().min(1).max(60),
    eyebrowBn: z.string().trim().max(90).nullable().optional(),
    title: z.string().trim().min(1).max(120),
    titleBn: z.string().trim().max(180).nullable().optional(),
    bodyMd: z.string().trim().min(1).max(10000),
    bodyMdBn: z.string().trim().max(14000).nullable().optional(),
    takeawayLabel: z.string().trim().min(1).max(60),
    takeawayLabelBn: z.string().trim().max(90).nullable().optional(),
    takeawayQuote: z.string().trim().min(1).max(400),
    takeawayQuoteBn: z.string().trim().max(560).nullable().optional(),
  })
  .strict();

export const nowEntrySchema = z
  .object({
    bucket: z.enum(["Building", "Exploring", "Growing"]),
    title: z.string().trim().min(1).max(120),
    titleBn: z.string().trim().max(180).nullable().optional(),
    detail: z.string().trim().min(1).max(400),
    detailBn: z.string().trim().max(560).nullable().optional(),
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
    labelBn: z.string().trim().max(90).nullable().optional(),
    handle: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(200),
    descriptionBn: z.string().trim().max(280).nullable().optional(),
    url: profileHrefSchema,
    category: z.enum(["Work", "Social"]),
    iconKey: z.enum(["github", "linkedin", "facebook", "globe", "mail", "whatsapp"]),
    featured: z.boolean(),
    sortOrder: z.number().int().min(0).max(999),
  })
  .strict();

export type PresignMediaInput = z.infer<typeof presignMediaSchema>;
export type ConfirmMediaInput = z.infer<typeof confirmMediaSchema>;
export type SiteConfigPayload = z.infer<typeof siteConfigDraftSchema>;

const VERCEL_RELEASE_LAYER_FALLBACK = {
  index: "06",
  title: "Release",
  role: "Vercel Edge Network, ISR & On-Demand Revalidation, Git/GitHub, and direct Cloudflare R2 media.",
  stack: ["Vercel", "Edge Network", "ISR", "Git / GitHub", "Cloudflare R2"],
  trace: [
    "git push -> vercel preview & edge production",
    "unstable_cache(['portfolio']) + isr",
    "revalidateTag('portfolio', { expire: 0 }) on publish",
  ],
};

function sanitizeLegacyStackLayers(layers: unknown): unknown {
  if (!Array.isArray(layers)) return layers;
  return layers.map((layer) => {
    if (!layer || typeof layer !== "object") return layer;
    const serialized = JSON.stringify(layer);
    if (/Firebase App Hosting|Cloud Run|Cloud CDN/i.test(serialized)) {
      return VERCEL_RELEASE_LAYER_FALLBACK;
    }
    return layer;
  });
}

export function parseSiteConfigPayload(raw: unknown): SiteConfigPayload {
  const candidate =
    raw && typeof raw === "object"
      ? {
          ...(raw as Record<string, unknown>),
          stackLayers: sanitizeLegacyStackLayers(
            (raw as Record<string, unknown>).stackLayers
          ),
        }
      : raw;

  const parsed = siteConfigDraftSchema.parse(candidate);

  try {
    const parsedUrl = new URL(parsed.seo.siteUrl);
    if (parsedUrl.hostname.toLowerCase().endsWith(".web.app")) {
      const normalizedUrl =
        process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
        "https://sahabulislamsifat.me";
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
export const fieldNoteSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens."),
    title: z.string().trim().min(1).max(160),
    titleBn: z.string().trim().max(220).nullable().optional(),
    summary: z.string().trim().min(1).max(400),
    summaryBn: z.string().trim().max(560).nullable().optional(),
    bodyMd: z.string().trim().min(1).max(30000),
    bodyMdBn: z.string().trim().max(38000).nullable().optional(),
    coverImageUrl: z.preprocess(
      (value) => (value === "" ? null : value),
      z.string().trim().max(2048).refine(isSafeImageUrl, "Use an HTTPS image URL or a /images/... path.").nullable().optional()
    ),
    tags: z.array(z.string().trim().min(1).max(40)).max(10),
    isPublished: z.boolean(),
    publishedAt: z.iso.datetime().nullable().optional(),
  })
  .strict();

export type FieldNoteInput = z.infer<typeof fieldNoteSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type ExperienceInput = z.infer<typeof experienceSchema>;
export type SkillTrackInput = z.infer<typeof skillTrackSchema>;
export type SkillTrackPatchInput = z.infer<typeof skillTrackPatchSchema>;
export type CapabilityInput = z.infer<typeof capabilitySchema>;
export type CertificateInput = z.infer<typeof certificateSchema>;
export type CertificatePatchInput = z.infer<typeof certificatePatchSchema>;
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

const siteConfigPatchBaseSchema = z
  .object({
    identity: siteConfigDraftSchema.shape.identity,
    seo: siteConfigDraftSchema.shape.seo,
    hero: siteConfigDraftSchema.shape.hero,
    stackLayers: siteConfigDraftSchema.shape.stackLayers,
    quoteBand: quoteBandSchema,
    ventures: z.array(ventureCardSchema).min(1).max(8),
    globalPresence: globalPresenceSchema,
    biography: biographySchema,
    bilingualOverrides: bilingualOverridesSchema,
    contact: siteConfigDraftSchema.shape.contact,
    resumeMeta: siteConfigDraftSchema.shape.resumeMeta,
  })
  .strict();

export const siteConfigPatchSchema = siteConfigPatchBaseSchema.partial().strict();

export const mediaAltTextSchema = z
  .object({
    altText: z.string().trim().max(240).nullable(),
  })
  .strict();

export const trafficRangeSchema = z.enum(["24h", "7d", "30d"]);

export const projectPatchSchema = projectPatchBaseSchema.partial().strict();
export const experiencePatchSchema = experienceSchema.partial().strict();
export const capabilityPatchSchema = capabilitySchema.partial().strict();
export const storyChapterPatchSchema = storyChapterSchema.partial().strict();
export const nowEntryPatchSchema = nowEntrySchema.partial().strict();
export const fieldNotePatchSchema = fieldNoteSchema.partial().strict();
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
