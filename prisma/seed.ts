import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import {
  parseSiteConfigPayload,
  type SiteConfigPayload,
} from "../src/lib/validations";
import {
  VERIFIED_CAPABILITIES,
  VERIFIED_EXPERIENCES,
  VERIFIED_NOW_ENTRIES,
  VERIFIED_PROFILE_LINKS,
  VERIFIED_PROJECTS,
  VERIFIED_SITE_CONFIG,
  VERIFIED_SKILL_TRACKS,
  VERIFIED_STORY_CHAPTERS,
} from "../src/lib/verified-baseline";

const INDEPENDENT_VENTURE = VERIFIED_SITE_CONFIG.ventures.find(
  (venture) => venture.id === "independent"
)!;
const LEGACY_DCU_BN =
  "\u09a2\u09be\u0995\u09be\u0020\u0995\u09c7\u09a8\u09cd\u09a6\u09cd\u09b0\u09c0\u09af\u09bc\u0020\u09ac\u09bf\u09b6\u09cd\u09ac\u09ac\u09bf\u09a6\u09cd\u09af\u09be\u09b2\u09af\u09bc";
const NOTE_SUMMARY_MIGRATIONS = [
  {
    slug: "agile-project-management-scrum-fundamentals",
    expectedSummaryBn:
      "জটিল সফটওয়্যার ও ক্লায়েন্ট প্রজেক্ট নির্ধারিত সময়ে ও নিখুঁতভাবে ডেলিভারি দেওয়ার জন্য অ্যাজাইল নীতিমালা, স্প্রিন্ট প্ল্যানিং এবং স্ক্রাম ফ্রেমওয়ার্কের ব্যবহারিক সারসংক্ষেপ।",
    summaryBn:
      "ঢাকা সেন্ট্রাল ইউনিভার্সিটিতে ব্যবসায়িক পড়াশোনার পাশাপাশি, জটিল সফটওয়্যার ও ক্লায়েন্ট প্রজেক্ট নির্ধারিত সময়ে ও নিখুঁতভাবে ডেলিভারি দিতে অ্যাজাইল নীতিমালা, স্প্রিন্ট প্ল্যানিং এবং স্ক্রাম ফ্রেমওয়ার্কের ব্যবহারিক সারসংক্ষেপ।",
  },
] as const;

const LEGACY_COPY_REPLACEMENTS = new Map<string, string>([
  [LEGACY_DCU_BN, "ঢাকা সেন্ট্রাল ইউনিভার্সিটি"],
  ["Independent Product & 3D Practice", INDEPENDENT_VENTURE.name],
  ["স্বতন্ত্র প্রোডাক্ট ও থ্রিডি ইঞ্জিনিয়ারিং", INDEPENDENT_VENTURE.nameBn ?? "আইটি ও স্বতন্ত্র ফুল-স্ট্যাক ডেভেলপমেন্ট"],
  ["Independent / Freelance Web Development", "IT & Independent Full-Stack Development"],
  ["স্বতন্ত্র / ফ্রিল্যান্স ফুল-স্ট্যাক ইঞ্জিনিয়ারিং", "আইটি ও স্বতন্ত্র ফুল-স্ট্যাক ডেভেলপমেন্ট"],
  [
    "ঢাকা ও বিশ্বজুড়ে নির্ভরযোগ্য এআই-ফার্স্ট ওয়েব ও সফটওয়্যার নির্মাণ।",
    "সিস্টেম, নোট ও কাজের ভাবনা ঘুরে দেখুন।",
  ],
  ["Independent Full-Stack & Web Developer", "Independent Full-Stack & Application Developer"],
  ["স্বতন্ত্র ফুল-স্ট্যাক ও ওয়েব ডেভেলপার", "স্বতন্ত্র ফুল-স্ট্যাক ও অ্যাপ্লিকেশন ডেভেলপার"],
  ["Dec 2015 – Present", "2024 – Present"],
  ["ডিসেম্বর ২০১৫ – বর্তমান", "২০২৪ – বর্তমান"],
  ["10+ Years", "Independent systems"],
  ["IT Since 2024", "Independent systems"],
  ["১০+ বছর", "স্বতন্ত্র সিস্টেম নির্মাণ"],
  [
    "Ten+ years shipping custom multi-tenant SaaS architectures, auction & marketplace workflows, and 60fps Three.js / React Three Fiber web experiences from architecture to release.",
    INDEPENDENT_VENTURE.summary,
  ],
  [
    "দশ বছরেরও বেশি সময় ধরে কাস্টম মাল্টি-টেন্যান্ট SaaS আর্কিটেকচার, অকশন ও মার্কেটপ্লেস ওয়ার্কফ্লো এবং ৬০ এফপিএস Three.js / React Three Fiber ওয়েব অভিজ্ঞতা নির্মাণ।",
    INDEPENDENT_VENTURE.summaryBn!,
  ],
  [
    "এআই-ফার্স্ট ফুল-স্ট্যাক ওয়েব, অ্যাপ্লিকেশন ও সফটওয়্যার ডেভেলপার — ২০১৫ সাল থেকে TypeScript, React, Next.js, Node.js/Express, Prisma ও PostgreSQL দিয়ে প্রোডাকশন সিস্টেম, ৪-স্তরের RBAC নিরাপত্তা, এজেন্টিক এআই ওয়ার্কফ্লো এবং ৬০ এফপিএস থ্রিডি ওয়েব অভিজ্ঞতা নির্মাণ করছি।",
    VERIFIED_SITE_CONFIG.resumeMeta.summaryBn!,
  ],
  [
    "AI-first full-stack web, application, and software developer building production TypeScript, React, Next.js, Node.js/Express, Prisma, and PostgreSQL systems with intentional UI craft, role-based access control, agentic development workflows, and interactive 3D web experiences.",
    VERIFIED_SITE_CONFIG.resumeMeta.summary,
  ],
  [
    "Delivering end-to-end web design, full-stack web applications, multi-tenant SaaS architectures, and interactive 3D web builds from initial product architecture through deployment.",
    "Building full-stack web and application projects, multi-tenant SaaS architectures, and interactive 3D web experiences since entering information technology in 2024.",
  ],
  [
    "প্রারম্ভিক সিস্টেম আর্কিটেকচার থেকে প্রোডাকশন ডিপ্লয়মেন্ট পর্যন্ত পূর্ণাঙ্গ ওয়েব অ্যাপ্লিকেশন, মাল্টি-টেন্যান্ট SaaS এবং ৬০ এফপিএস ইন্টারঅ্যাক্টিভ থ্রিডি ওয়েব সিস্টেম তৈরি করছি।",
    "২০২৪ সালে তথ্যপ্রযুক্তিতে প্রবেশের পর থেকে ফুল-স্ট্যাক ওয়েব ও অ্যাপ্লিকেশন, মাল্টি-টেন্যান্ট SaaS এবং ইন্টারঅ্যাক্টিভ থ্রিডি ওয়েব অভিজ্ঞতা তৈরি করছি।",
  ],
  [
    "I began building for the web in December 2015, driven by curiosity about how visual structure and underlying code meet. Based in Dhaka, Bangladesh, I work across frontend craft and full-stack backend architecture so ideas ship as complete, dependable products.",
    VERIFIED_STORY_CHAPTERS[0]!.bodyMd,
  ],
  ["Starting early, staying curious", VERIFIED_STORY_CHAPTERS[0]!.title],
  ["অল্প বয়সে শুরু, কৌতূহল ধরে রাখা", VERIFIED_STORY_CHAPTERS[0]!.titleBn!],
  [
    "ডিসেম্বর ২০১৫ সালে ওয়েবের সাথে আমার পথচলা শুরু—ভিজ্যুয়াল কাঠামো আর পেছনের কোড কীভাবে একসাথে কাজ করে, সেই কৌতূহল থেকেই। মিঠাপুকুর, রংপুরের শিকড় থেকে ঢাকায় থিতু হয়ে আমি এখন ফ্রন্টএন্ডের সূক্ষ্ম নকশা আর ফুল-স্ট্যাক ব্যাকএন্ড আর্কিটেকচার দুটোই সমান যত্নে তৈরি করি, যাতে প্রতিটি ধারণা পরিপূর্ণ ও নির্ভরযোগ্য প্রোডাক্টে রূপ নেয়।",
    VERIFIED_STORY_CHAPTERS[0]!.bodyMdBn!,
  ],
  [
    "Across TypeScript, React, Next.js, Node.js, Express, Prisma, and PostgreSQL—as well as interactive 3D builds with Three.js and GSAP—I care about how every layer holds up together: crisp typography, predictable state boundaries, and strict server validation.",
    VERIFIED_STORY_CHAPTERS[1]!.bodyMd,
  ],
  [
    "TypeScript, React, Next.js, Node.js, Express, Prisma এবং PostgreSQL—পাশাপাশি Three.js ও GSAP দিয়ে নির্মিত ইন্টারঅ্যাক্টিভ থ্রিডি ওয়েব—সব ক্ষেত্রেই আমি পুরো সিস্টেমের সমন্বয়কে গুরুত্ব দিই। স্পষ্ট টাইপোগ্রাফি, স্থির স্টেট বাউন্ডারি এবং কঠোর সার্ভার ভ্যালিডেশন একসাথে থাকলে তবেই প্রোডাক্ট দীর্ঘস্থায়ী হয়।",
    VERIFIED_STORY_CHAPTERS[1]!.bodyMdBn!,
  ],
  [
    "Serving as Partner & Technical Development Lead at Fly With Safety and Partner & Web Design & Development Lead at DeSitudio Agency taught me how architectural decisions directly serve real users, collaborators, and business workflows.",
    VERIFIED_STORY_CHAPTERS[2]!.bodyMd,
  ],
  [
    "Fly With Safety-তে পার্টনার ও টেকনিক্যাল ডেভেলপমেন্ট লিড এবং DeSitudio Agency-তে ওয়েব ডিজাইন ও ডেভেলপমেন্ট লিড হিসেবে কাজ করা আমাকে শিখিয়েছে—প্রতিটি আর্কিটেকচারাল সিদ্ধান্ত কীভাবে বাস্তব ব্যবহারকারী, সহকর্মী ও ব্যবসার প্রবাহকে সরাসরি এগিয়ে নেয়।",
    VERIFIED_STORY_CHAPTERS[2]!.bodyMdBn!,
  ],
  [
    `আমার জীবনদর্শন সহজ—ইতিবাচক মানসিকতা ধরে রাখা, জীবন থেকে শেখা, উদ্দেশ্য নিয়ে সৃষ্টি করা এবং প্রতিটি অভিজ্ঞতার মাধ্যমে নিজেকে আরও উন্নত করা। ${LEGACY_DCU_BN}ে পড়াশোনা, শিক্ষকতা ও বাঁধনের স্বেচ্ছাসেবী কাজের পাশাপাশি প্রতিটি নতুন সফটওয়্যার প্রজেক্ট আমাকে আরও দায়িত্বশীল ইঞ্জিনিয়ার করে তোলে।`,
    VERIFIED_STORY_CHAPTERS[3]!.bodyMdBn!,
  ],
  [
    `DeSitudio Agency-তে ডিজাইন, ভিডিও ও ফুল-স্ট্যাক ইঞ্জিনিয়ারিং দলের সাথে কাজ করার পাশাপাশি ${LEGACY_DCU_BN}ে উচ্চশিক্ষা এগিয়ে নেওয়া।`,
    VERIFIED_NOW_ENTRIES[2]!.detailBn!,
  ],
]);

function migrateLegacyText(
  existing: string | null | undefined,
  fallback: string | null | undefined
): string | null {
  if (typeof existing === "string" && existing.trim().length > 0) {
    return LEGACY_COPY_REPLACEMENTS.get(existing) ?? existing;
  }
  if (typeof fallback === "string" && fallback.trim().length > 0) {
    return fallback;
  }
  return null;
}

function migrateLegacyList(
  existing: readonly string[] | null | undefined,
  fallback: readonly string[] | null | undefined
): string[] {
  if (Array.isArray(existing) && existing.some((item) => item.trim().length > 0)) {
    return existing.map((item) => LEGACY_COPY_REPLACEMENTS.get(item) ?? item);
  }
  return Array.isArray(fallback) ? [...fallback] : [];
}

function migrateLegacyCopyTree(value: unknown): unknown {
  if (typeof value === "string") {
    return LEGACY_COPY_REPLACEMENTS.get(value) ?? value;
  }
  if (Array.isArray(value)) return value.map(migrateLegacyCopyTree);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, migrateLegacyCopyTree(child)])
    );
  }
  return value;
}

for (const filename of [".env.local", ".env"]) {
  const filePath = resolve(process.cwd(), filename);
  if (existsSync(filePath)) {
    loadEnv({ path: filePath });
  }
}

const OWNER_EMAIL = (
  process.env.OWNER_EMAIL?.trim() || "sahabulislamsifat@gmail.com"
).toLowerCase();

function backfillText(existing: string, fallback: string): string;
function backfillText(
  existing: string | null | undefined,
  fallback: string | null | undefined
): string | null;
function backfillText(
  existing: string | null | undefined,
  fallback: string | null | undefined
): string | null {
  return migrateLegacyText(existing, fallback);
}

function backfillList(
  existing: readonly string[] | null | undefined,
  fallback: readonly string[] | null | undefined
): string[] {
  return migrateLegacyList(existing, fallback);
}

function pickPreservedAvatarUrl(
  rawPayload: unknown,
  fallback: string | null | undefined
) {
  if (rawPayload && typeof rawPayload === "object") {
    const identity = (rawPayload as { identity?: unknown }).identity;
    if (identity && typeof identity === "object") {
      const rawAvatar = (identity as { avatarUrl?: unknown }).avatarUrl;
      if (typeof rawAvatar === "string" && rawAvatar.trim().length > 0) {
        return rawAvatar.trim();
      }
    }
  }
  return fallback ?? VERIFIED_SITE_CONFIG.identity.avatarUrl ?? null;
}

const LEGACY_HERO_HEADLINE =
  "Building thoughtful web systems [from interface to infrastructure.]";
const LEGACY_TITLE = "Design-Minded Full-Stack Web Developer";
const LEGACY_QUOTE_TEXT =
  "A positive spirit, learning from life, creating with purpose, and growing through every experience.";

function backfillSiteConfigPayload(
  rawPayload: unknown,
  normalized: SiteConfigPayload
): SiteConfigPayload {
  const base = VERIFIED_SITE_CONFIG;
  const hero =
    normalized.hero.headline === LEGACY_HERO_HEADLINE
      ? base.hero
      : normalized.hero;
  const quoteBand =
    normalized.quoteBand.quote === LEGACY_QUOTE_TEXT
      ? base.quoteBand
      : normalized.quoteBand;

  return migrateLegacyCopyTree({
    ...normalized,
    seo: {
      ...normalized.seo,
      siteUrl:
        normalized.seo.siteUrl === "https://sahabulislamsifat.vercel.app"
          ? base.seo.siteUrl
          : normalized.seo.siteUrl,
      title: normalized.seo.title.includes(LEGACY_TITLE)
        ? base.seo.title
        : normalized.seo.title,
    },
    identity: {
      ...normalized.identity,
      title:
        normalized.identity.title === LEGACY_TITLE
          ? base.identity.title
          : normalized.identity.title,
      statusLabel:
        normalized.identity.statusLabel === "Building thoughtful web systems"
          ? base.identity.statusLabel
          : normalized.identity.statusLabel,
      monogram:
        normalized.identity.monogram === "SF"
          ? base.identity.monogram
          : normalized.identity.monogram,
      avatarUrl: pickPreservedAvatarUrl(
        rawPayload,
        normalized.identity.avatarUrl
      ),
    },
    hero: {
      ...hero,
      metrics: base.hero.metrics,
    },
    stackLayers: normalized.stackLayers.map((layer, idx) => {
      const fb =
        base.stackLayers.find((s) => s.index === layer.index) ??
        base.stackLayers[idx];
      if (!fb) return layer;
      return {
        ...layer,
        titleBn: backfillText(layer.titleBn, fb.titleBn),
        roleBn: backfillText(layer.roleBn, fb.roleBn),
        traceBn: backfillList(layer.traceBn, fb.traceBn),
      };
    }),
    quoteBand: {
      ...quoteBand,
      quoteBn: backfillText(quoteBand.quoteBn, base.quoteBand.quoteBn),
      roleBn: backfillText(quoteBand.roleBn, base.quoteBand.roleBn),
      contextBn: backfillText(quoteBand.contextBn, base.quoteBand.contextBn),
    },
    ventures: normalized.ventures.map((venture) => {
      const fb = base.ventures.find((v) => v.id === venture.id);
      if (!fb) return venture;
      return {
        ...venture,
        nameBn: backfillText(venture.nameBn, fb.nameBn),
        roleBn: backfillText(venture.roleBn, fb.roleBn),
        periodBn: backfillText(venture.periodBn, fb.periodBn),
        summaryBn: backfillText(venture.summaryBn, fb.summaryBn),
        urlLabelBn: backfillText(venture.urlLabelBn, fb.urlLabelBn),
      };
    }),
    globalPresence: {
      ...normalized.globalPresence,
      summary:
        normalized.globalPresence.summary ===
        "Available for senior full-stack engineering roles, technical leadership, and selective product builds."
          ? base.globalPresence.summary
          : normalized.globalPresence.summary,
      baseCityBn: backfillText(
        normalized.globalPresence.baseCityBn,
        base.globalPresence.baseCityBn
      ),
      baseCountryBn: backfillText(
        normalized.globalPresence.baseCountryBn,
        base.globalPresence.baseCountryBn
      ),
      availabilityBadgeBn: backfillText(
        normalized.globalPresence.availabilityBadgeBn,
        base.globalPresence.availabilityBadgeBn
      ),
      subtitleBn: backfillText(
        normalized.globalPresence.subtitleBn,
        base.globalPresence.subtitleBn
      ),
      summaryBn:
        normalized.globalPresence.summaryBn ===
        "সিনিয়র ফুল-স্ট্যাক ইঞ্জিনিয়ারিং, টেকনিক্যাল লিডারশিপ এবং বাছাইকৃত প্রোডাক্ট নির্মাণে রিমোট ও প্রজেক্ট-ভিত্তিক কাজের জন্য উন্মুক্ত।"
          ? base.globalPresence.summaryBn
          : backfillText(
              normalized.globalPresence.summaryBn,
              base.globalPresence.summaryBn
            ),
      hubs: normalized.globalPresence.hubs.map((hub) => {
        const fb = base.globalPresence.hubs.find((h) => h.id === hub.id);
        if (!fb) return hub;
        return {
          ...hub,
          cityBn: backfillText(hub.cityBn, fb.cityBn),
        };
      }),
    },
    biography: {
      education: normalized.biography.education.map((edu) => {
        const fb = base.biography.education.find((e) => e.id === edu.id);
        if (!fb) return edu;
        return {
          ...edu,
          degreeBn: backfillText(edu.degreeBn, fb.degreeBn),
          fieldBn: backfillText(edu.fieldBn, fb.fieldBn),
          institutionBn: backfillText(edu.institutionBn, fb.institutionBn),
          periodBn: backfillText(edu.periodBn, fb.periodBn),
          resultBn: backfillText(edu.resultBn, fb.resultBn),
          statusBn: backfillText(edu.statusBn, fb.statusBn),
        };
      }),
      teaching: {
        ...normalized.biography.teaching,
        roleBn: backfillText(
          normalized.biography.teaching.roleBn,
          base.biography.teaching.roleBn
        ),
        periodBn: backfillText(
          normalized.biography.teaching.periodBn,
          base.biography.teaching.periodBn
        ),
        summaryBn: backfillText(
          normalized.biography.teaching.summaryBn,
          base.biography.teaching.summaryBn
        ),
      },
      community: normalized.biography.community.map((comm) => {
        const fb = base.biography.community.find((c) => c.id === comm.id);
        if (!fb) return comm;
        return {
          ...comm,
          organizationBn: backfillText(comm.organizationBn, fb.organizationBn),
          roleBn: backfillText(comm.roleBn, fb.roleBn),
          contextBn: backfillText(comm.contextBn, fb.contextBn),
          periodBn: backfillText(comm.periodBn, fb.periodBn),
          summaryBn: backfillText(comm.summaryBn, fb.summaryBn),
        };
      }),
      roots: {
        ...normalized.biography.roots,
        hometownBn: backfillText(
          normalized.biography.roots.hometownBn,
          base.biography.roots.hometownBn
        ),
        currentBaseBn: backfillText(
          normalized.biography.roots.currentBaseBn,
          base.biography.roots.currentBaseBn
        ),
        nationalityBn: backfillText(
          normalized.biography.roots.nationalityBn,
          base.biography.roots.nationalityBn
        ),
        languages: normalized.biography.roots.languages.map((lang) => {
          const fb = base.biography.roots.languages.find(
            (l) => l.name.toLowerCase() === lang.name.toLowerCase()
          );
          if (!fb) return lang;
          return {
            ...lang,
            nameBn: backfillText(lang.nameBn, fb.nameBn),
            levelBn: backfillText(lang.levelBn, fb.levelBn),
          };
        }),
        interestsBn: backfillList(
          normalized.biography.roots.interestsBn,
          base.biography.roots.interestsBn
        ),
        softSkillsBn: backfillList(
          normalized.biography.roots.softSkillsBn,
          base.biography.roots.softSkillsBn
        ),
      },
    },
    bilingualOverrides: {
      seoTitleBn: backfillText(
        normalized.bilingualOverrides.seoTitleBn,
        base.bilingualOverrides.seoTitleBn
      ),
      seoDescriptionBn: backfillText(
        normalized.bilingualOverrides.seoDescriptionBn,
        base.bilingualOverrides.seoDescriptionBn
      ),
      identityLocationBn: backfillText(
        normalized.bilingualOverrides.identityLocationBn,
        base.bilingualOverrides.identityLocationBn
      ),
      heroEyebrowBn: (
        backfillText(
          normalized.bilingualOverrides.heroEyebrowBn,
          base.bilingualOverrides.heroEyebrowBn
        ) ?? base.bilingualOverrides.heroEyebrowBn ?? ""
      ).replace(/\s+GMT\+6$/u, ""),
      heroHeadlineBn: backfillText(
        normalized.bilingualOverrides.heroHeadlineBn,
        base.bilingualOverrides.heroHeadlineBn
      ),
      heroSubheadlineBn: backfillText(
        normalized.bilingualOverrides.heroSubheadlineBn,
        base.bilingualOverrides.heroSubheadlineBn
      ),
      heroPrimaryCtaBn: backfillText(
        normalized.bilingualOverrides.heroPrimaryCtaBn,
        base.bilingualOverrides.heroPrimaryCtaBn
      ),
      heroSecondaryCtaBn: backfillText(
        normalized.bilingualOverrides.heroSecondaryCtaBn,
        base.bilingualOverrides.heroSecondaryCtaBn
      ),
      identityTitleBn: backfillText(
        normalized.bilingualOverrides.identityTitleBn,
        base.bilingualOverrides.identityTitleBn
      ),
      identityPhilosophyBn: backfillText(
        normalized.bilingualOverrides.identityPhilosophyBn,
        base.bilingualOverrides.identityPhilosophyBn
      ),
      identityStatusBn: backfillText(
        normalized.bilingualOverrides.identityStatusBn,
        base.bilingualOverrides.identityStatusBn
      ),
      quoteTextBn: backfillText(
        normalized.bilingualOverrides.quoteTextBn,
        base.bilingualOverrides.quoteTextBn
      ),
      footerNoteBn: backfillText(
        normalized.bilingualOverrides.footerNoteBn,
        base.bilingualOverrides.footerNoteBn
      ),
    },
    contact: {
      ...normalized.contact,
      availabilityNoteBn: backfillText(
        normalized.contact.availabilityNoteBn,
        base.contact.availabilityNoteBn
      ),
    },
    resumeMeta: {
      ...normalized.resumeMeta,
      headline:
        normalized.resumeMeta.headline === LEGACY_TITLE
          ? base.resumeMeta.headline
          : normalized.resumeMeta.headline,
      headlineBn: backfillText(
        normalized.resumeMeta.headlineBn,
        base.resumeMeta.headlineBn
      ),
      summaryBn: backfillText(
        normalized.resumeMeta.summaryBn,
        base.resumeMeta.summaryBn
      ),
    },
  }) as SiteConfigPayload;
}

async function main() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is required to run prisma/seed.ts. Configure .env.local or .env first."
    );
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.ownerAuth.upsert({
      where: { email: OWNER_EMAIL },
      create: {
        email: OWNER_EMAIL,
        totpEnabled: false,
        totpSecret: null,
      },
      update: {},
    });

    for (const migration of NOTE_SUMMARY_MIGRATIONS) {
      const note = await prisma.fieldNote.findUnique({
        where: { slug: migration.slug },
        select: { id: true, isPublished: true, summaryBn: true },
      });
      if (note?.isPublished && note.summaryBn === migration.expectedSummaryBn) {
        await prisma.fieldNote.update({
          where: { id: note.id },
          data: { summaryBn: migration.summaryBn },
        });
      }
    }

    const jsonPayload = VERIFIED_SITE_CONFIG as unknown as Prisma.InputJsonValue;
    const existingSiteConfig = await prisma.siteConfig.findUnique({
      where: { id: "primary" },
    });

    if (!existingSiteConfig) {
      await prisma.siteConfig.create({
        data: {
          id: "primary",
          draftRevision: 1,
          liveRevision: 1,
          hasUnpublished: false,
          draftPayload: jsonPayload,
          livePayload: jsonPayload,
        },
      });
    } else {
      const normalizedDraft = parseSiteConfigPayload(
        existingSiteConfig.draftPayload
      );
      const normalizedLive = parseSiteConfigPayload(
        existingSiteConfig.livePayload
      );
      const cleanDraft = backfillSiteConfigPayload(
        existingSiteConfig.draftPayload,
        normalizedDraft
      );
      const cleanLive = backfillSiteConfigPayload(
        existingSiteConfig.livePayload,
        normalizedLive
      );

      await prisma.siteConfig.update({
        where: { id: "primary" },
        data: {
          draftPayload: cleanDraft as unknown as Prisma.InputJsonValue,
          livePayload: cleanLive as unknown as Prisma.InputJsonValue,
        },
      });
    }

    for (const project of VERIFIED_PROJECTS) {
      const existing = await prisma.project.findUnique({
        where: { slug: project.slug },
        select: {
          id: true,
          titleBn: true,
          taglineBn: true,
          overviewBn: true,
          roleBn: true,
          productTypeBn: true,
          statusLabelBn: true,
          caseStudyMdBn: true,
        },
      });
      if (!existing) {
        await prisma.project.create({ data: project });
      } else {
        await prisma.project.update({
          where: { id: existing.id },
          data: {
            titleBn: backfillText(existing.titleBn, project.titleBn),
            taglineBn: backfillText(existing.taglineBn, project.taglineBn),
            overviewBn: backfillText(existing.overviewBn, project.overviewBn),
            roleBn: backfillText(existing.roleBn, project.roleBn),
            productTypeBn: backfillText(
              existing.productTypeBn,
              project.productTypeBn
            ),
            statusLabelBn: backfillText(
              existing.statusLabelBn,
              project.statusLabelBn
            ),
            caseStudyMdBn: backfillText(
              existing.caseStudyMdBn,
              project.caseStudyMdBn
            ),
          },
        });
      }
    }

    for (const { id, ...exp } of VERIFIED_EXPERIENCES) {
      const existing = await prisma.experience.findUnique({
        where: { id },
        select: {
          id: true,
          organization: true,
          organizationBn: true,
          role: true,
          roleBn: true,
          location: true,
          locationBn: true,
          periodLabel: true,
          periodLabelBn: true,
          summary: true,
          summaryBn: true,
          highlights: true,
          highlightsBn: true,
          techStack: true,
          layersTouched: true,
        },
      });
      if (!existing) {
        await prisma.experience.create({ data: { id, ...exp } });
      } else {
        await prisma.experience.update({
          where: { id },
          data: {
            organization: backfillText(existing.organization, exp.organization),
            organizationBn: backfillText(
              existing.organizationBn,
              exp.organizationBn
            ),
            role: backfillText(existing.role, exp.role),
            roleBn: backfillText(existing.roleBn, exp.roleBn),
            location: backfillText(existing.location, exp.location),
            locationBn: backfillText(existing.locationBn, exp.locationBn),
            periodLabel: backfillText(existing.periodLabel, exp.periodLabel),
            periodLabelBn: backfillText(
              existing.periodLabelBn,
              exp.periodLabelBn
            ),
            summary: backfillText(existing.summary, exp.summary),
            summaryBn: backfillText(existing.summaryBn, exp.summaryBn),
            highlights: backfillList(existing.highlights, exp.highlights),
            highlightsBn: backfillList(existing.highlightsBn, exp.highlightsBn),
            techStack: backfillList(existing.techStack, exp.techStack),
            layersTouched:
              id === "exp-office-operations"
                ? []
                : backfillList(existing.layersTouched, exp.layersTouched),
          },
        });
      }
    }

    for (const { id, ...track } of VERIFIED_SKILL_TRACKS) {
      const existing = await prisma.skillTrack.findUnique({
        where: { id },
        select: { id: true, nameBn: true, descriptionBn: true },
      });
      if (!existing) {
        await prisma.skillTrack.create({ data: { id, ...track } });
      } else {
        await prisma.skillTrack.update({
          where: { id },
          data: {
            nameBn: backfillText(existing.nameBn, track.nameBn),
            descriptionBn: backfillText(
              existing.descriptionBn,
              track.descriptionBn
            ),
          },
        });
      }
    }

    for (const { id, ...cap } of VERIFIED_CAPABILITIES) {
      const existing = await prisma.capability.findUnique({
        where: { id },
        select: {
          id: true,
          nameBn: true,
          categoryBn: true,
          summaryBn: true,
          deliverablesBn: true,
        },
      });
      if (!existing) {
        await prisma.capability.create({ data: { id, ...cap } });
      } else {
        await prisma.capability.update({
          where: { id },
          data: {
            nameBn: backfillText(existing.nameBn, cap.nameBn),
            categoryBn: backfillText(existing.categoryBn, cap.categoryBn),
            summaryBn: backfillText(existing.summaryBn, cap.summaryBn),
            deliverablesBn: backfillList(
              existing.deliverablesBn,
              cap.deliverablesBn
            ),
          },
        });
      }
    }

    for (const chapter of VERIFIED_STORY_CHAPTERS) {
      const existing = await prisma.storyChapter.findUnique({
        where: { chapterNumber: chapter.chapterNumber },
        select: {
          id: true,
          eyebrow: true,
          eyebrowBn: true,
          title: true,
          titleBn: true,
          bodyMd: true,
          bodyMdBn: true,
          takeawayLabel: true,
          takeawayLabelBn: true,
          takeawayQuote: true,
          takeawayQuoteBn: true,
        },
      });
      if (!existing) {
        await prisma.storyChapter.create({ data: chapter });
      } else {
        await prisma.storyChapter.update({
          where: { id: existing.id },
          data: {
            eyebrow: backfillText(existing.eyebrow, chapter.eyebrow),
            eyebrowBn: backfillText(existing.eyebrowBn, chapter.eyebrowBn),
            title: backfillText(existing.title, chapter.title),
            titleBn: backfillText(existing.titleBn, chapter.titleBn),
            bodyMd: backfillText(existing.bodyMd, chapter.bodyMd),
            bodyMdBn: backfillText(existing.bodyMdBn, chapter.bodyMdBn),
            takeawayLabel: backfillText(
              existing.takeawayLabel,
              chapter.takeawayLabel
            ),
            takeawayLabelBn: backfillText(
              existing.takeawayLabelBn,
              chapter.takeawayLabelBn
            ),
            takeawayQuote: backfillText(
              existing.takeawayQuote,
              chapter.takeawayQuote
            ),
            takeawayQuoteBn: backfillText(
              existing.takeawayQuoteBn,
              chapter.takeawayQuoteBn
            ),
          },
        });
      }
    }

    for (const { id, ...entry } of VERIFIED_NOW_ENTRIES) {
      const existing = await prisma.nowEntry.findUnique({
        where: { id },
        select: { id: true, title: true, titleBn: true, detail: true, detailBn: true },
      });
      if (!existing) {
        await prisma.nowEntry.create({ data: { id, ...entry } });
      } else {
        await prisma.nowEntry.update({
          where: { id },
          data: {
            title: backfillText(existing.title, entry.title),
            titleBn: backfillText(existing.titleBn, entry.titleBn),
            detail: backfillText(existing.detail, entry.detail),
            detailBn: backfillText(existing.detailBn, entry.detailBn),
          },
        });
      }
    }

    for (const { id, ...link } of VERIFIED_PROFILE_LINKS) {
      const existing = await prisma.profileLink.findUnique({
        where: { id },
        select: { id: true, labelBn: true, descriptionBn: true },
      });
      if (!existing) {
        await prisma.profileLink.create({ data: { id, ...link } });
      } else {
        await prisma.profileLink.update({
          where: { id },
          data: {
            labelBn: backfillText(existing.labelBn, link.labelBn),
            descriptionBn: backfillText(
              existing.descriptionBn,
              link.descriptionBn
            ),
          },
        });
      }
    }

    // Non-destructively backfill existing verified Certificate Bengali fields when blank
    const certMatches = await prisma.certificate.findMany({
      where: { driveFileId: "1_YCwCkHp5r0G70Y0CU2t0wsBROAok5FM" },
      select: { id: true, issuedLabelBn: true, summaryBn: true },
    });
    for (const cert of certMatches) {
      await prisma.certificate.update({
        where: { id: cert.id },
        data: {
          issuedLabelBn: backfillText(cert.issuedLabelBn, "জানুয়ারি ২০২৫"),
          summaryBn: backfillText(
            cert.summaryBn,
            "ক্রেডেনশিয়াল আইডি: WEB10-2458 (ব্যাচ ১০)। সময়মতো HTML, CSS, JavaScript এবং React ব্যবহার করে একাধিক পূর্ণাঙ্গ ওয়েব প্রজেক্ট নির্মাণের উৎকর্ষস্বরূপ প্রদত্ত সনদ।"
          ),
        },
      });
    }

    console.log(
      "Non-destructively seeded and backfilled bilingual portfolio defaults across SiteConfig, 10 Projects, 4 Experiences, 4 SkillTracks, 26 Capabilities, 4 StoryChapters, 3 NowEntries, and 8 ProfileLinks."
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});
