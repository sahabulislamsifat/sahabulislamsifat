import { FieldNotesManager } from "@/components/admin/field-notes-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminFieldNotesPage() {
  await requireAdminPageSession();

  const notes = await db.fieldNote.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  return (
    <FieldNotesManager
      initialNotes={notes.map((note) => ({
        id: note.id,
        slug: note.slug,
        title: note.title,
        titleBn: note.titleBn,
        summary: note.summary,
        summaryBn: note.summaryBn,
        bodyMd: note.bodyMd,
        bodyMdBn: note.bodyMdBn,
        coverImageUrl: note.coverImageUrl,
        tags: note.tags,
        isPublished: note.isPublished,
        publishedAt: note.publishedAt ? note.publishedAt.toISOString() : null,
        updatedAt: note.updatedAt.toISOString(),
      }))}
    />
  );
}
