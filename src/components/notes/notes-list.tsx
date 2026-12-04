"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { MonoLabel, TagList } from "@/components/ui/portfolio-primitives";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { PublicFieldNoteSummary } from "@/lib/public-pages-data";

function formatNoteDate(value: string | null, isBn: boolean): string {
  if (!value) return isBn ? "প্রকাশিত" : "Published";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return isBn ? "প্রকাশিত" : "Published";
  return new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function NotesList({ notes }: { notes: PublicFieldNoteSummary[] }) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const [search, setSearch] = React.useState("");
  const [selectedTag, setSelectedTag] = React.useState<string | null>(null);
  const tags = React.useMemo(
    () =>
      Array.from(new Set(notes.flatMap((note) => note.tags))).sort((a, b) =>
        a.localeCompare(b, isBn ? "bn-BD" : "en-US")
      ),
    [isBn, notes]
  );
  const filteredNotes = notes.filter((note) => {
    if (selectedTag && !note.tags.includes(selectedTag)) return false;
    const needle = search.trim().toLocaleLowerCase(isBn ? "bn-BD" : "en-US");
    if (!needle) return true;
    const searchable = [
      note.title,
      note.titleBn,
      note.summary,
      note.summaryBn,
      note.slug,
      ...note.tags,
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase(isBn ? "bn-BD" : "en-US");
    return searchable.includes(needle);
  });

  return (
    <section
      className="fn-archive"
      aria-labelledby="notes-archive-heading"
    >
      <div className="fn-archive-head">
        <div>
          <MonoLabel tone="accent">
            {isBn ? "আর্কাইভ · প্রকাশিত লেখা" : "ARCHIVE · PUBLISHED WRITING"}
          </MonoLabel>
          <h2 id="notes-archive-heading" className="fn-archive-title">
            {isBn ? "প্রকাশিত নোট ও আর্টিকেল" : "Published Articles & Logs"}
          </h2>
        </div>
        <MonoLabel tone="muted" data-numeric="">
          {new Intl.NumberFormat(isBn ? "bn-BD" : "en-US").format(notes.length)}{" "}
          {isBn ? "টি নোট" : notes.length === 1 ? "note" : "notes"}
        </MonoLabel>
      </div>

      <div className="fn-toolbar">
        <label className="fn-search min-w-0" htmlFor="notes-search">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">{isBn ? "নোট খুঁজুন" : "Search notes"}</span>
          <input
            id="notes-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={isBn ? "নোট খুঁজুন…" : "Search notes…"}
            className="min-h-9 min-w-0 flex-1 bg-transparent font-sans text-sm text-foreground outline-none placeholder:text-muted-foreground lg:min-h-11"
          />
        </label>

        {tags.length > 0 ? (
          <div className="fn-filters max-w-full flex-nowrap overflow-x-auto no-scrollbar" aria-label={isBn ? "ট্যাগ দিয়ে ফিল্টার" : "Filter by tag"}>
            <button
              type="button"
              aria-pressed={selectedTag === null}
              onClick={() => setSelectedTag(null)}
              className="fn-filter min-h-9 shrink-0 whitespace-nowrap lg:min-h-11"
            >
              {isBn ? "সব" : "All"}
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                aria-pressed={selectedTag === tag}
                onClick={() => setSelectedTag(tag)}
                className="fn-filter min-h-9 shrink-0 whitespace-nowrap lg:min-h-11"
              >
                {tag}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {filteredNotes.length > 0 ? (
        <div
          className="fn-card-grid"
          data-count={Math.min(filteredNotes.length, 3)}
          data-reveal-stagger=""
        >
          {filteredNotes.map((note) => {
            const title = pickLocalizedText(locale, note.title, note.titleBn);
            const summary = pickLocalizedText(
              locale,
              note.summary,
              note.summaryBn
            );
            const minutes = note.readTimeMinutes[isBn ? "bn" : "en"];
            const date = formatNoteDate(note.publishedAt ?? note.updatedAt, isBn);

            return (
              <article
                key={note.slug}
                className="fn-note-card group min-w-0 max-sm:p-4"
                data-interactive-surface=""
                data-spotlight=""
              >
                {note.coverImageUrl ? (
                  <div className="fn-note-image">
                    <Image
                      src={note.coverImageUrl}
                      alt={title}
                      fill
                      sizes="(max-width: 699px) 100vw, (max-width: 1099px) 50vw, 33vw"
                      unoptimized
                      className="rounded-xs object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                    />
                  </div>
                ) : null}

                <div className="fn-note-card-body min-w-0">
                  <div className="fn-note-card-meta min-w-0 flex-wrap">
                    <MonoLabel tone="muted">{date}</MonoLabel>
                    <span aria-hidden="true" className="text-line-strong">·</span>
                    <MonoLabel tone="muted" data-numeric="">
                      {minutes} {messages.notesPage.minRead}
                    </MonoLabel>
                  </div>
                  <h3 className="fn-note-card-title">
                    <Link href={`/notes/${note.slug}`} className="[overflow-wrap:anywhere]">
                      {title}
                    </Link>
                  </h3>
                  <p className="fn-note-card-summary [overflow-wrap:anywhere]">{summary}</p>
                  {note.tags.length > 0 ? (
                    <TagList items={note.tags} className="fn-note-card-tags" />
                  ) : null}
                  <Link href={`/notes/${note.slug}`} className="fn-note-card-link min-h-9 [overflow-wrap:anywhere] lg:min-h-11">
                    <span>{messages.notesPage.readNote}</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="fn-no-results" role="status">
          {isBn
            ? "এই অনুসন্ধান বা ট্যাগে কোনো নোট পাওয়া যায়নি।"
            : "No notes match this search or tag."}
        </p>
      )}
    </section>
  );
}
