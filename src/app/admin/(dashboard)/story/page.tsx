import { StoryNowManager } from "@/components/admin/story-now-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminStoryNowPage() {
  await requireAdminPageSession();
  const [chapters, nowEntries] = await Promise.all([
    db.storyChapter.findMany({
      orderBy: { chapterNumber: "asc" },
    }),
    db.nowEntry.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    }),
  ]);

  return (
    <StoryNowManager
      initialChapters={chapters.map((c) => ({
        id: c.id,
        chapterNumber: c.chapterNumber,
        eyebrow: c.eyebrow,
        title: c.title,
        bodyMd: c.bodyMd,
        takeawayLabel: c.takeawayLabel,
        takeawayQuote: c.takeawayQuote,
      }))}
      initialNowEntries={nowEntries.map((entry) => ({
        id: entry.id,
        bucket:
          entry.bucket === "Exploring" || entry.bucket === "Growing"
            ? entry.bucket
            : "Building",
        title: entry.title,
        detail: entry.detail,
        sortOrder: entry.sortOrder,
      }))}
    />
  );
}
