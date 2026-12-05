'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLocale } from '@/components/providers/locale-provider';
import { MarkdownProse } from '@/components/shared/markdown-prose';
import { ReadingProgress } from '@/components/shared/reading-progress';
import { MonoLabel, PageHeader, PageShell, TagList } from '@/components/ui/portfolio-primitives';
import { pickLocalizedText } from '@/lib/i18n/localize';
import type { PublicFieldNote } from '@/lib/public-pages-data';

function formatNoteDate(value: string | null, isBn: boolean): string {
  if (!value) return isBn ? 'প্রকাশিত' : 'Published';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return isBn ? 'প্রকাশিত' : 'Published';
  return new Intl.DateTimeFormat(isBn ? 'bn-BD' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

function estimateReadMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function NoteDetailClient({ note }: { note: PublicFieldNote }) {
  const { locale, messages } = useLocale();
  const isBn = locale === 'bn';

  const title = pickLocalizedText(locale, note.title, note.titleBn);
  const summary = pickLocalizedText(locale, note.summary, note.summaryBn);
  const bodyMd = pickLocalizedText(locale, note.bodyMd, note.bodyMdBn);
  const dateLabel = formatNoteDate(note.publishedAt ?? note.updatedAt, isBn);
  const readMinutes = estimateReadMinutes(bodyMd);

  return (
    <PageShell width="reading" spacing="compact" data-page="note-detail">
      <ReadingProgress />
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <Link
          href="/notes"
          className="inline-flex min-h-11 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>{messages.nav.notes}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground [overflow-wrap:anywhere]">
          <span>{dateLabel}</span>
          <span aria-hidden="true">·</span>
          <span data-numeric="">
            {readMinutes} {messages.notesPage.minRead}
          </span>
        </div>
      </div>

      <PageHeader
        eyebrow={messages.notesPage.fieldNoteEyebrow}
        title={title}
        description={summary}
        className="mb-8"
      >
        {note.tags.length > 0 ? <TagList items={note.tags} className="mt-6" /> : null}
        {note.coverImageUrl ? (
          <div className="relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-xs border border-line bg-surface-raised">
            <Image
              src={note.coverImageUrl}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, 900px"
              priority
              unoptimized
              className="rounded-xs object-cover"
            />
          </div>
        ) : null}
      </PageHeader>

      <article className="border-t border-line pt-8 [overflow-wrap:anywhere] [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:overscroll-x-contain [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_a]:[overflow-wrap:anywhere] [&_code]:[overflow-wrap:anywhere]">
        <MarkdownProse content={bodyMd} />
      </article>

      <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
        <Link
          href="/notes"
          className="inline-flex min-h-11 items-center gap-2 font-mono text-[12px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>{messages.notesPage.backToNotes}</span>
        </Link>

        <MonoLabel tone="accent">
          <Link
            href="/work"
            className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <span>{messages.notesPage.exploreWork}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </MonoLabel>
      </footer>
    </PageShell>
  );
}
