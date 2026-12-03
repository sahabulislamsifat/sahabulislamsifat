"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  AdminFieldLabel,
  AdminFrostedCard,
  AdminNestedWell,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import {
  BilingualInput,
  BilingualTextarea,
} from "@/components/admin/bilingual-field";
import { MarkdownProse } from "@/components/shared/markdown-prose";
import { R2ImageUploaderPicker } from "@/components/admin/r2-image-uploader-picker";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminFetch } from "@/lib/admin-fetch";
import { useLocale } from "@/components/providers/locale-provider";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
import { cn } from "@/lib/utils";

export interface AdminFieldNoteItem {
  id: string;
  slug: string;
  title: string;
  titleBn: string | null;
  summary: string;
  summaryBn: string | null;
  bodyMd: string;
  bodyMdBn: string | null;
  coverImageUrl: string | null;
  tags: string[];
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

function emptyNoteForm() {
  return {
    slug: "",
    title: "",
    titleBn: "",
    summary: "",
    summaryBn: "",
    bodyMd:
      "## Context\n\nDocument the architecture decision, trade-offs, and outcome.",
    bodyMdBn: "",
    coverImageUrl: "",
    tagsText: "Architecture, Engineering",
    isPublished: false,
  };
}

function toNoteForm(note: AdminFieldNoteItem) {
  return {
    slug: note.slug,
    title: note.title,
    titleBn: note.titleBn ?? "",
    summary: note.summary,
    summaryBn: note.summaryBn ?? "",
    bodyMd: note.bodyMd,
    bodyMdBn: note.bodyMdBn ?? "",
    coverImageUrl: note.coverImageUrl ?? "",
    tagsText: note.tags.join(", "),
    isPublished: note.isPublished,
  };
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function FieldNotesManager({
  initialNotes,
}: {
  initialNotes: AdminFieldNoteItem[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const { locale } = useLocale();
  const copy = (text: string) => getAdminCopy(text, locale);
  const isBn = locale === "bn";
  const [notes, setNotes] = React.useState(initialNotes);
  const [selectedId, setSelectedId] = React.useState<string | "new">(
    initialNotes[0]?.id ?? "new"
  );
  const [form, setForm] = React.useState(() =>
    initialNotes[0] ? toNoteForm(initialNotes[0]) : emptyNoteForm()
  );
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);
  const activeBodyLocale = React.useRef<"en" | "bn">("en");

  const selectedNote =
    selectedId === "new"
      ? null
      : notes.find((note) => note.id === selectedId) ?? null;

  function insertMarkdownImage(url: string) {
    const active = document.activeElement;
    const editor =
      active instanceof HTMLTextAreaElement && active.id.startsWith("note-body-")
        ? active
        : (document.getElementById(`note-body-${activeBodyLocale.current}`) as HTMLTextAreaElement | null);
    const isBangla = editor
      ? editor.id.endsWith("-bn")
      : activeBodyLocale.current === "bn";
    const field = isBangla ? "bodyMdBn" : "bodyMd";
    const current = form[field];
    const start = editor?.selectionStart ?? current.length;
    const end = editor?.selectionEnd ?? current.length;
    const before = current.slice(0, start);
    const after = current.slice(end);
    const separator = before && !before.endsWith("\n") ? "\n" : "";
    const inserted = `![Image](${url})`;
    const next = `${before}${separator}${inserted}${after}`;
    const cursor = before.length + separator.length + inserted.length;

    setForm((previous) => ({ ...previous, [field]: next }));
    requestAnimationFrame(() => {
      editor?.focus();
      editor?.setSelectionRange(cursor, cursor);
    });
  }

  function selectNote(id: string | "new") {
    setSelectedId(id);
    setConfirmDeleteId(null);
    setSlugTouched(id !== "new");
    if (id === "new") {
      setForm(emptyNoteForm());
      return;
    }
    const found = notes.find((note) => note.id === id);
    if (found) {
      setForm(toNoteForm(found));
    }
  }

  async function handleSaveNote(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const tags = form.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        slug: form.slug.trim().toLowerCase(),
        title: form.title.trim(),
        titleBn: form.titleBn.trim() || null,
        summary: form.summary.trim(),
        summaryBn: form.summaryBn.trim() || null,
        bodyMd: form.bodyMd.trim(),
        bodyMdBn: form.bodyMdBn.trim() || null,
        coverImageUrl: form.coverImageUrl.trim() || null,
        tags,
        isPublished: form.isPublished,
      };

      const isCreate = selectedId === "new";
      const result = await adminFetch<{
        note?: AdminFieldNoteItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(isCreate ? "/api/admin/notes" : `/api/admin/notes/${selectedId}`, {
        method: isCreate ? "POST" : "PATCH",
        body: payload,
      });

      if (!result.ok || !result.data.note) {
        notify("error", result.ok ? "Failed to save field note." : result.error);
        return;
      }

      const saved = result.data.note;
      setNotes((prev) =>
        isCreate
          ? [saved, ...prev]
          : prev.map((item) => (item.id === saved.id ? saved : item))
      );
      setSelectedId(saved.id);
      setForm(toNoteForm(saved));
      setSlugTouched(true);
      if (result.data.revision) {
        applyRevisionUpdate(result.data.revision);
      }
      notify(
        "success",
        isCreate
          ? `Created field note "${saved.title}" pending publish.`
          : `Saved "${saved.title}" (remember to Publish to refresh /notes).`
      );
    } catch {
      notify("error", "Unexpected error saving field note.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteNote(id: string) {
    if (deleting) return;
    setDeleting(true);
    try {
      const result = await adminFetch<{
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(`/api/admin/notes/${id}`, {
        method: "DELETE",
      });
      if (!result.ok) {
        notify("error", result.error);
        return;
      }

      const nextList = notes.filter((n) => n.id !== id);
      setNotes(nextList);
      setConfirmDeleteId(null);
      if (nextList[0]) {
        selectNote(nextList[0].id);
      } else {
        selectNote("new");
      }
      if (result.data.revision) {
        applyRevisionUpdate(result.data.revision);
      }
      notify("success", "Deleted field note.");
    } catch {
      notify("error", "Unexpected error deleting field note.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminWorkspaceHeader
        eyebrow="CONTENT · FIELD NOTES"
        title="Field notes & engineering log"
        description="Write architecture essays and debugging notes in Markdown (EN + বাংলা). Notes appear publicly on /notes when Published and after clicking ↑ Publish."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/notes"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              <span>{copy("View /notes")}</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Button
              type="button"
              size="sm"
              onClick={() => selectNote("new")}
            >
              <Plus className="size-3.5" />
              <span>{copy("New note")}</span>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
        <AdminFrostedCard className="space-y-2 p-4">
          <div className="flex items-center justify-between border-b border-line pb-2.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {copy("All notes")}
            </span>
            <span className="font-mono text-[11px] text-primary-text tabular-nums">
              {notes.length}
            </span>
          </div>

          {notes.length === 0 ? (
            <AdminNestedWell className="py-6 text-center text-xs text-muted-foreground">
              {copy("No notes written yet. Create your first engineering note on the right.")}
            </AdminNestedWell>
          ) : (
            <ul className="m-0 grid list-none gap-1.5 p-0">
              {notes.map((note) => {
                const active = note.id === selectedId;
                return (
                  <li key={note.id} className="min-w-0 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => selectNote(note.id)}
                      className={cn(
                        "w-full min-w-0 overflow-hidden rounded-sm border px-3 py-2.5 text-left transition-colors",
                        active
                          ? "border-primary-line bg-primary-soft text-foreground"
                          : "border-transparent bg-(--cms-well) text-ink-soft hover:border-line hover:text-foreground"
                      )}
                    >
                      <div className="flex min-w-0 items-center justify-between gap-2 overflow-hidden">
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                          {isBn ? note.titleBn || note.title : note.title}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-xs px-2 py-0.5 font-mono text-[10px]",
                            note.isPublished
                              ? "bg-success/15 text-success"
                              : "bg-surface-solid text-muted-foreground"
                          )}
                        >
                          {copy(note.isPublished ? "Live" : "Draft")}
                        </span>
                      </div>
                      <div className="mt-1 min-w-0 truncate font-mono text-[11px] text-muted-foreground">
                        /{note.slug}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </AdminFrostedCard>

        <form onSubmit={(e) => void handleSaveNote(e)}>
          <AdminFrostedCard className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <h2 className="max-w-full truncate text-base font-semibold text-foreground">
                  {selectedNote
                    ? copy(`Editing: ${isBn ? selectedNote.titleBn || selectedNote.title : selectedNote.title}`)
                    : copy("Create field note")}
                </h2>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {selectedNote
                    ? `/notes/${selectedNote.slug}`
                    : copy("Choose a unique URL slug")}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-sm border border-line bg-(--cms-well) px-3 py-1.5 text-xs font-medium text-foreground">
                  <Switch
                    checked={form.isPublished}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({ ...prev, isPublished: checked }))
                    }
                  />
                  <span>{copy(form.isPublished ? "Published" : "Draft only")}</span>
                </label>

                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Save className="size-3.5" />
                  )}
                  <span>{copy(saving ? "Saving..." : "Save note")}</span>
                </Button>
              </div>
            </div>

            <BilingualInput
              id="note-title"
              label="Note Title"
              required
              enPlaceholder={copy("Design-minded R2 media pipelines")}
              valueEn={form.title}
              valueBn={form.titleBn}
              onChangeEn={(nextTitle) => {
                setForm((prev) => ({
                  ...prev,
                  title: nextTitle,
                  ...(selectedId === "new" && !slugTouched
                    ? { slug: slugifyTitle(nextTitle) }
                    : {}),
                }));
              }}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, titleBn: v }))}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <AdminFieldLabel
                  htmlFor="note-slug"
                  label="URL Slug"
                  hint="lowercase a-z, 0-9, hyphens"
                />
                <Input
                  id="note-slug"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({
                      ...prev,
                      slug: e.target.value.toLowerCase(),
                    }));
                  }}
                  placeholder={copy("r2-media-pipelines")}
                  className="font-mono"
                  required
                />
              </div>

              <div>
                <AdminFieldLabel
                  htmlFor="note-tags"
                  label="Tags"
                  hint="Comma-separated, max 10"
                />
                <Input
                  id="note-tags"
                  value={form.tagsText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, tagsText: e.target.value }))
                  }
                  placeholder={copy("Architecture, PostgreSQL, Next.js")}
                />
              </div>
            </div>

            <BilingualTextarea
              id="note-summary"
              label="Summary"
              hint={`${form.summary.length} / 400`}
              required
              rows={2}
              enPlaceholder={copy("One-sentence abstract displayed in /notes log and SEO meta description.")}
              valueEn={form.summary}
              valueBn={form.summaryBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, summary: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, summaryBn: v }))}
            />

            <R2ImageUploaderPicker
              id="note-cover-image"
              label="Note cover image"
              value={form.coverImageUrl}
              onChange={(coverImageUrl) =>
                setForm((prev) => ({ ...prev, coverImageUrl: String(coverImageUrl) }))
              }
            />

            <div>
              <Tabs defaultValue="write" className="w-full">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <AdminFieldLabel
                    htmlFor="note-body-en"
                    label="Markdown body (EN + বাংলা)"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <R2ImageUploaderPicker
                      id="note-body-image"
                      label="Insert image"
                      value=""
                      compact
                      onChange={() => undefined}
                      onPick={insertMarkdownImage}
                    />
                    <TabsList>
                  <TabsTrigger value="write">{copy("Edit Markdown")}</TabsTrigger>
                      <TabsTrigger value="preview-en">{copy("Preview EN")}</TabsTrigger>
                      <TabsTrigger value="preview-bn">{copy("Preview বাংলা")}</TabsTrigger>
                    </TabsList>
                  </div>
                </div>

                <TabsContent
                  value="write"
                  onFocusCapture={(event) => {
                    const target = event.target;
                    if (target instanceof HTMLTextAreaElement && target.id.endsWith("-bn")) {
                      activeBodyLocale.current = "bn";
                    } else if (target instanceof HTMLTextAreaElement && target.id.endsWith("-en")) {
                      activeBodyLocale.current = "en";
                    }
                  }}
                >
                  <BilingualTextarea
                    id="note-body"
                    label="Markdown Article"
                    required
                    rows={12}
                    monoEn
                    valueEn={form.bodyMd}
                    valueBn={form.bodyMdBn}
                    onChangeEn={(v) =>
                      setForm((prev) => ({ ...prev, bodyMd: v }))
                    }
                    onChangeBn={(v) =>
                      setForm((prev) => ({ ...prev, bodyMdBn: v }))
                    }
                  />
                </TabsContent>

                <TabsContent value="preview-en">
                  <div className="cms-nested min-h-[260px] p-5">
                    <MarkdownProse content={form.bodyMd} />
                  </div>
                </TabsContent>

                <TabsContent value="preview-bn">
                  <div className="cms-nested min-h-[260px] p-5 font-bengali">
                    <MarkdownProse content={form.bodyMdBn || form.bodyMd} />
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {selectedNote ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <span className="font-mono text-[11px] text-muted-foreground">
                  {copy("Updated")}{" "}
                  {new Date(selectedNote.updatedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>

                {confirmDeleteId === selectedNote.id ? (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={deleting}
                      onClick={() => void handleDeleteNote(selectedNote.id)}
                    >
                      {deleting ? (
                        <>
                          <Loader2 className="size-3.5 animate-spin" />
                          <span>{copy("Deleting...")}</span>
                        </>
                      ) : (
                        copy("Confirm delete")
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      {copy("Cancel")}
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirmDeleteId(selectedNote.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                    <span>{copy("Delete note")}</span>
                  </Button>
                )}
              </div>
            ) : null}
          </AdminFrostedCard>
        </form>
      </div>
    </div>
  );
}
