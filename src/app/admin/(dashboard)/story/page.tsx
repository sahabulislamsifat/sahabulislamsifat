import { StoryNowManager } from "@/components/admin/story-now-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getOrInitializeSiteConfigRow } from "@/lib/admin-mutations";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminStoryNowPage() {
  await requireAdminPageSession();
  const [config, chapters, nowEntries] = await Promise.all([
    getOrInitializeSiteConfigRow(),
    db.storyChapter.findMany({
      orderBy: { chapterNumber: "asc" },
    }),
    db.nowEntry.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    }),
  ]);

  return (
    <StoryNowManager
      initialBiography={config.draftPayload.biography}
      initialChapters={chapters.map((c) => ({
        id: c.id,
        chapterNumber: c.chapterNumber,
        eyebrow: c.eyebrow,
        eyebrowBn: c.eyebrowBn,
        title: c.title,
        titleBn: c.titleBn,
        bodyMd: c.bodyMd,
        bodyMdBn: c.bodyMdBn,
        takeawayLabel: c.takeawayLabel,
        takeawayLabelBn: c.takeawayLabelBn,
        takeawayQuote: c.takeawayQuote,
        takeawayQuoteBn: c.takeawayQuoteBn,
      }))}
      initialNowEntries={nowEntries.map((entry) => ({
        id: entry.id,
        bucket:
          entry.bucket === "Exploring" || entry.bucket === "Growing"
            ? entry.bucket
            : "Building",
        title: entry.title,
        titleBn: entry.titleBn,
        detail: entry.detail,
        detailBn: entry.detailBn,
        sortOrder: entry.sortOrder,
      }))}
    />
  );
}
