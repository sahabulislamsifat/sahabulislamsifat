import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import {
  VERIFIED_CAPABILITIES,
  VERIFIED_EXPERIENCES,
  VERIFIED_NOW_ENTRIES,
  VERIFIED_PROFILE_LINKS,
  VERIFIED_PROJECTS,
  VERIFIED_SITE_CONFIG,
  VERIFIED_STORY_CHAPTERS,
} from "../src/lib/verified-baseline";

for (const filename of [".env.local", ".env"]) {
  const filePath = resolve(process.cwd(), filename);
  if (existsSync(filePath)) {
    loadEnv({ path: filePath });
  }
}

const OWNER_EMAIL = (
  process.env.OWNER_EMAIL?.trim() || "sahabulislamsifat@gmail.com"
).toLowerCase();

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

    const jsonPayload = VERIFIED_SITE_CONFIG as unknown as Prisma.InputJsonValue;
    await prisma.siteConfig.upsert({
      where: { id: "primary" },
      create: {
        id: "primary",
        draftRevision: 1,
        liveRevision: 1,
        hasUnpublished: false,
        draftPayload: jsonPayload,
        livePayload: jsonPayload,
      },
      update: {},
    });

    for (const project of VERIFIED_PROJECTS) {
      await prisma.project.upsert({
        where: { slug: project.slug },
        create: project,
        update: {
          title: project.title,
          tagline: project.tagline,
          overview: project.overview,
          role: project.role,
          category: project.category,
          statusLabel: project.statusLabel,
          previewVariant: project.previewVariant,
          liveUrl: project.liveUrl ?? null,
          repoUrl: project.repoUrl ?? null,
          techStack: project.techStack,
          layersTouched: project.layersTouched,
          caseStudyMd: project.caseStudyMd,
          featured: project.featured,
          isPublished: project.isPublished,
          sortOrder: project.sortOrder,
        },
      });
    }

    for (const { id, ...exp } of VERIFIED_EXPERIENCES) {
      await prisma.experience.upsert({
        where: { id },
        create: { id, ...exp },
        update: exp,
      });
    }

    for (const { id, ...cap } of VERIFIED_CAPABILITIES) {
      await prisma.capability.upsert({
        where: { id },
        create: { id, ...cap },
        update: cap,
      });
    }

    for (const chapter of VERIFIED_STORY_CHAPTERS) {
      await prisma.storyChapter.upsert({
        where: { chapterNumber: chapter.chapterNumber },
        create: chapter,
        update: {
          eyebrow: chapter.eyebrow,
          title: chapter.title,
          bodyMd: chapter.bodyMd,
          takeawayLabel: chapter.takeawayLabel,
          takeawayQuote: chapter.takeawayQuote,
        },
      });
    }

    for (const { id, ...entry } of VERIFIED_NOW_ENTRIES) {
      await prisma.nowEntry.upsert({
        where: { id },
        create: { id, ...entry },
        update: entry,
      });
    }

    for (const { id, ...link } of VERIFIED_PROFILE_LINKS) {
      await prisma.profileLink.upsert({
        where: { id },
        create: { id, ...link },
        update: link,
      });
    }

    console.log(
      "Seeded verified Phase 4 baseline (OwnerAuth, SiteConfig, 5 Projects, 3 Experiences, Capabilities, 4 StoryChapters, 3 NowEntries, 7 ProfileLinks)."
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});
