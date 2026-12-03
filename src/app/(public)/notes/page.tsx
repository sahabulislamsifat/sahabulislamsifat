import type { Metadata } from "next";
import { NotesEmpty } from "@/components/notes/notes-empty";
import { NotesList } from "@/components/notes/notes-list";
import { PageShell } from "@/components/ui/portfolio-primitives";
import { getPublishedFieldNotesSafe } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Field Notes",
    description: `Engineering field notes, architecture decisions, and write-ups from ${siteConfig.identity.fullName}.`,
    path: "/notes",
    siteConfig,
    siteUrl,
  });
}

export default async function NotesPage() {
  const { notes } = await getPublishedFieldNotesSafe();
  const latestNote = notes[0];

  return (
    <PageShell width="default" spacing="compact" data-page="notes">
      <NotesEmpty
        publishedCount={notes.length}
        latestTitle={latestNote?.title}
        latestTitleBn={latestNote?.titleBn}
      />
      {notes.length > 0 ? <NotesList notes={notes} /> : null}
    </PageShell>
  );
}
