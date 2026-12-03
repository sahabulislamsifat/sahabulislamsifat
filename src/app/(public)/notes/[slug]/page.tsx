import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoteDetailClient } from "@/components/notes/note-detail-client";
import { getFieldNoteBySlugSafe } from "@/lib/public-pages-data";
import {
  buildFieldNoteJsonLd,
  buildPublicPageMetadata,
  getLiveSeoContext,
} from "@/lib/seo";

export const dynamicParams = true;
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [detail, { siteConfig, siteUrl }] = await Promise.all([
    getFieldNoteBySlugSafe(slug),
    getLiveSeoContext(),
  ]);

  if (!detail) {
    return {
      title: "Note Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return buildPublicPageMetadata({
    title: `${detail.note.title} — Field Notes`,
    description: detail.note.summary,
    path: `/notes/${detail.note.slug}`,
    siteConfig,
    siteUrl,
    imageUrl: detail.note.coverImageUrl,
    openGraphType: "article",
  });
}

export default async function FieldNoteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getFieldNoteBySlugSafe(slug);

  if (!detail) {
    notFound();
  }

  const { siteUrl } = await getLiveSeoContext();
  const jsonLd = JSON.stringify(
    buildFieldNoteJsonLd(detail.note, siteUrl)
  ).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <NoteDetailClient note={detail.note} />
    </>
  );
}
