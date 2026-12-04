"use client";

import * as React from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  ADMIN_SELECT_CLASS,
  AdminFieldLabel,
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import {
  BilingualInput,
  BilingualTextarea,
} from "@/components/admin/bilingual-field";
import { BiographyEditorCard } from "@/components/admin/biography-editor";
import { MarkdownProse } from "@/components/shared/markdown-prose";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminFetch } from "@/lib/admin-fetch";
import { cn } from "@/lib/utils";
import type { SiteConfigPayload } from "@/lib/validations";

export interface AdminStoryChapterItem {
  id: string;
  chapterNumber: number;
  eyebrow: string;
  eyebrowBn: string | null;
  title: string;
  titleBn: string | null;
  bodyMd: string;
  bodyMdBn: string | null;
  takeawayLabel: string;
  takeawayLabelBn: string | null;
  takeawayQuote: string;
  takeawayQuoteBn: string | null;
}

export interface AdminNowEntryItem {
  id: string;
  bucket: "Building" | "Exploring" | "Growing";
  title: string;
  titleBn: string | null;
  detail: string;
  detailBn: string | null;
  sortOrder: number;
}

function toChapterForm(ch: AdminStoryChapterItem | null, count: number) {
  if (!ch) {
    const nextNum = Math.min(4, count + 1);
    return {
      chapterNumber: nextNum,
      eyebrow: `0${nextNum} / CHAPTER`,
      eyebrowBn: "",
      title: "",
      titleBn: "",
      bodyMd: "",
      bodyMdBn: "",
      takeawayLabel: "What stayed with me",
      takeawayLabelBn: "",
      takeawayQuote: "",
      takeawayQuoteBn: "",
    };
  }
  return {
    chapterNumber: ch.chapterNumber,
    eyebrow: ch.eyebrow,
    eyebrowBn: ch.eyebrowBn ?? "",
    title: ch.title,
    titleBn: ch.titleBn ?? "",
    bodyMd: ch.bodyMd,
    bodyMdBn: ch.bodyMdBn ?? "",
    takeawayLabel: ch.takeawayLabel,
    takeawayLabelBn: ch.takeawayLabelBn ?? "",
    takeawayQuote: ch.takeawayQuote,
    takeawayQuoteBn: ch.takeawayQuoteBn ?? "",
  };
}

export function StoryNowManager({
  initialBiography,
  initialChapters,
  initialNowEntries,
}: {
  initialBiography: SiteConfigPayload["biography"];
  initialChapters: AdminStoryChapterItem[];
  initialNowEntries: AdminNowEntryItem[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const [chapters, setChapters] = React.useState(initialChapters);
  const [nowEntries, setNowEntries] = React.useState(initialNowEntries);

  const [selectedChapterId, setSelectedChapterId] = React.useState(
    initialChapters[0]?.id ?? "new"
  );
  const activeChapter =
    chapters.find((c) => c.id === selectedChapterId) ?? null;

  const [chapterForm, setChapterForm] = React.useState(() =>
    toChapterForm(activeChapter, chapters.length)
  );
  const [savingChapter, setSavingChapter] = React.useState(false);

  function selectChapter(id: string | "new") {
    setSelectedChapterId(id);
    if (id === "new") {
      setChapterForm(toChapterForm(null, chapters.length));
      return;
    }
    const found = chapters.find((c) => c.id === id) ?? null;
    if (found) setChapterForm(toChapterForm(found, chapters.length));
  }

  async function handleSaveChapter(event: React.FormEvent) {
    event.preventDefault();
    if (savingChapter) return;
    setSavingChapter(true);
    try {
      const isCreate = selectedChapterId === "new";
      const url = isCreate
        ? "/api/admin/story"
        : `/api/admin/story/${selectedChapterId}`;

      const result = await adminFetch<{
        chapter?: AdminStoryChapterItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(url, {
        method: isCreate ? "POST" : "PATCH",
        body: {
          chapterNumber: chapterForm.chapterNumber,
          eyebrow: chapterForm.eyebrow.trim(),
          eyebrowBn: chapterForm.eyebrowBn.trim() || null,
          title: chapterForm.title.trim(),
          titleBn: chapterForm.titleBn.trim() || null,
          bodyMd: chapterForm.bodyMd.trim(),
          bodyMdBn: chapterForm.bodyMdBn.trim() || null,
          takeawayLabel: chapterForm.takeawayLabel.trim(),
          takeawayLabelBn: chapterForm.takeawayLabelBn.trim() || null,
          takeawayQuote: chapterForm.takeawayQuote.trim(),
          takeawayQuoteBn: chapterForm.takeawayQuoteBn.trim() || null,
        },
      });

      if (!result.ok || !result.data.chapter) {
        notify(
          "error",
          result.ok ? "Failed to save story chapter." : result.error
        );
        return;
      }

      const saved = result.data.chapter;
      setChapters((prev) => {
        const next = isCreate
          ? [...prev, saved]
          : prev.map((c) => (c.id === saved.id ? saved : c));
        return next.sort((a, b) => a.chapterNumber - b.chapterNumber);
      });
      setSelectedChapterId(saved.id);
      setChapterForm(toChapterForm(saved, chapters.length));
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Saved Story Chapter 0${saved.chapterNumber}.`);
    } catch {
      notify("error", "Unexpected error saving story chapter.");
    } finally {
      setSavingChapter(false);
    }
  }

  const [editingNowId, setEditingNowId] = React.useState<string | "new">("new");
  const [nowForm, setNowForm] = React.useState<{
    bucket: "Building" | "Exploring" | "Growing";
    title: string;
    titleBn: string;
    detail: string;
    detailBn: string;
    sortOrder: number;
  }>({
    bucket: "Building",
    title: "",
    titleBn: "",
    detail: "",
    detailBn: "",
    sortOrder: initialNowEntries.length + 1,
  });
  const [savingNow, setSavingNow] = React.useState(false);
  const [deletingNowId, setDeletingNowId] = React.useState<string | null>(null);

  function loadNowForm(entry: AdminNowEntryItem | null) {
    if (!entry) {
      setEditingNowId("new");
      setNowForm({
        bucket: "Building",
        title: "",
        titleBn: "",
        detail: "",
        detailBn: "",
        sortOrder: nowEntries.length + 1,
      });
      return;
    }
    setEditingNowId(entry.id);
    setNowForm({
      bucket: entry.bucket,
      title: entry.title,
      titleBn: entry.titleBn ?? "",
      detail: entry.detail,
      detailBn: entry.detailBn ?? "",
      sortOrder: entry.sortOrder,
    });
  }

  async function handleSaveNow(event: React.FormEvent) {
    event.preventDefault();
    if (savingNow) return;
    setSavingNow(true);
    try {
      const isCreate = editingNowId === "new";
      const result = await adminFetch<{
        entry?: AdminNowEntryItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(isCreate ? "/api/admin/now" : `/api/admin/now/${editingNowId}`, {
        method: isCreate ? "POST" : "PATCH",
        body: {
          bucket: nowForm.bucket,
          title: nowForm.title.trim(),
          titleBn: nowForm.titleBn.trim() || null,
          detail: nowForm.detail.trim(),
          detailBn: nowForm.detailBn.trim() || null,
          sortOrder: nowForm.sortOrder,
        },
      });

      if (!result.ok || !result.data.entry) {
        notify("error", result.ok ? "Failed to save /now entry." : result.error);
        return;
      }

      const saved = result.data.entry;
      setNowEntries((prev) => {
        const next = isCreate
          ? [...prev, saved]
          : prev.map((e) => (e.id === saved.id ? saved : e));
        return next.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      loadNowForm(null);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Saved /now focus entry "${saved.title}".`);
    } catch {
      notify("error", "Unexpected error saving /now entry.");
    } finally {
      setSavingNow(false);
    }
  }

  async function handleDeleteNow(id: string) {
    if (deletingNowId) return;
    setDeletingNowId(id);
    try {
      const result = await adminFetch<{
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(`/api/admin/now/${id}`, { method: "DELETE" });

      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      setNowEntries((prev) => prev.filter((e) => e.id !== id));
      if (editingNowId === id) loadNowForm(null);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", "Removed /now entry.");
    } catch {
      notify("error", "Unexpected error removing /now entry.");
    } finally {
      setDeletingNowId(null);
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="SITE & IDENTITY · STORY & NOW"
        title="Editorial Narrative & Living Focus"
        description="Edit the 4 structured chapters at /story and manage Building / Exploring / Growing updates at /now with side-by-side EN + বাংলা fields."
      />

      <Tabs defaultValue="story" className="space-y-4">
        <TabsList className="max-w-full flex-nowrap justify-start overflow-x-auto no-scrollbar">
          <TabsTrigger value="story" className="flex-none shrink-0">
            Story Chapters ({chapters.length})
          </TabsTrigger>
          <TabsTrigger value="now" className="flex-none shrink-0">
            Now Entries ({nowEntries.length})
          </TabsTrigger>
          <TabsTrigger value="biography" className="flex-none shrink-0">
            Biography &amp; Community
          </TabsTrigger>
        </TabsList>

        <TabsContent value="story" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <AdminFrostedCard className="space-y-2 lg:col-span-4">
              <div className="flex items-center justify-between pb-2">
                <span className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                  Chapters (01 / 04)
                </span>
                {chapters.length < 4 ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => selectChapter("new")}
                    className="h-7 font-mono text-[11px]"
                  >
                    <Plus className="size-3" />
                    <span>New</span>
                  </Button>
                ) : null}
              </div>

              {chapters.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => selectChapter(chapter.id)}
                  className={cn(
                    "w-full rounded-sm border px-3 py-2.5 text-left transition-colors",
                    selectedChapterId === chapter.id
                      ? "border-primary-line bg-primary-soft text-foreground"
                      : "border-transparent bg-(--cms-well) text-ink-soft hover:border-line hover:text-foreground"
                  )}
                >
                  <div className="font-mono text-[10px] text-accent uppercase">
                    {chapter.eyebrow}
                  </div>
                  <div className="mt-0.5 text-sm font-medium">
                    {chapter.title}
                  </div>
                </button>
              ))}
            </AdminFrostedCard>

            <AdminFrostedCard className="lg:col-span-8">
              <form onSubmit={handleSaveChapter} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <div>
                    <AdminFieldLabel htmlFor="ch-num" label="Chapter # (1-4)" />
                    <Input
                      id="ch-num"
                      type="number"
                      min={1}
                      max={4}
                      value={chapterForm.chapterNumber}
                      onChange={(e) =>
                        setChapterForm((prev) => ({
                          ...prev,
                          chapterNumber: Number.parseInt(e.target.value, 10) || 1,
                        }))
                      }
                      className="font-mono"
                      required
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <BilingualInput
                      id="ch-eyebrow"
                      label="Chapter Eyebrow"
                      required
                      valueEn={chapterForm.eyebrow}
                      valueBn={chapterForm.eyebrowBn}
                      onChangeEn={(v) =>
                        setChapterForm((prev) => ({ ...prev, eyebrow: v }))
                      }
                      onChangeBn={(v) =>
                        setChapterForm((prev) => ({ ...prev, eyebrowBn: v }))
                      }
                    />
                  </div>
                </div>

                <BilingualInput
                  id="ch-title"
                  label="Chapter Heading"
                  required
                  valueEn={chapterForm.title}
                  valueBn={chapterForm.titleBn}
                  onChangeEn={(v) =>
                    setChapterForm((prev) => ({ ...prev, title: v }))
                  }
                  onChangeBn={(v) =>
                    setChapterForm((prev) => ({ ...prev, titleBn: v }))
                  }
                />

                <div>
                  <Tabs defaultValue="write">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-text-primary">
                        Chapter Markdown Narrative (EN + বাংলা)
                      </span>
                      <TabsList className="h-7">
                        <TabsTrigger value="write" className="text-xs">
                          Write
                        </TabsTrigger>
                        <TabsTrigger value="preview-en" className="text-xs">
                          Preview EN
                        </TabsTrigger>
                        <TabsTrigger value="preview-bn" className="text-xs">
                          Preview বাংলা
                        </TabsTrigger>
                      </TabsList>
                    </div>
                    <TabsContent value="write">
                      <BilingualTextarea
                        id="ch-body"
                        label="Markdown Narrative"
                        required
                        rows={7}
                        monoEn
                        valueEn={chapterForm.bodyMd}
                        valueBn={chapterForm.bodyMdBn}
                        onChangeEn={(v) =>
                          setChapterForm((prev) => ({ ...prev, bodyMd: v }))
                        }
                        onChangeBn={(v) =>
                          setChapterForm((prev) => ({ ...prev, bodyMdBn: v }))
                        }
                      />
                    </TabsContent>
                    <TabsContent value="preview-en">
                      <div className="cms-nested min-h-40 p-4">
                        <MarkdownProse content={chapterForm.bodyMd} />
                      </div>
                    </TabsContent>
                    <TabsContent value="preview-bn">
                      <div className="cms-nested min-h-40 p-4 font-bengali">
                        <MarkdownProse
                          content={chapterForm.bodyMdBn || chapterForm.bodyMd}
                        />
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>

                <BilingualInput
                  id="ch-takeaway-label"
                  label="Reflection Label"
                  required
                  valueEn={chapterForm.takeawayLabel}
                  valueBn={chapterForm.takeawayLabelBn}
                  onChangeEn={(v) =>
                    setChapterForm((prev) => ({ ...prev, takeawayLabel: v }))
                  }
                  onChangeBn={(v) =>
                    setChapterForm((prev) => ({ ...prev, takeawayLabelBn: v }))
                  }
                />

                <BilingualInput
                  id="ch-takeaway-quote"
                  label="Pullout Reflection Quote"
                  required
                  valueEn={chapterForm.takeawayQuote}
                  valueBn={chapterForm.takeawayQuoteBn}
                  onChangeEn={(v) =>
                    setChapterForm((prev) => ({ ...prev, takeawayQuote: v }))
                  }
                  onChangeBn={(v) =>
                    setChapterForm((prev) => ({ ...prev, takeawayQuoteBn: v }))
                  }
                />

                <div className="flex justify-end pt-2">
                  <Button type="submit" size="sm" disabled={savingChapter}>
                    {savingChapter ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Save className="size-3.5" />
                    )}
                    <span>{savingChapter ? "Saving..." : "Save Chapter"}</span>
                  </Button>
                </div>
              </form>
            </AdminFrostedCard>
          </div>
        </TabsContent>

        <TabsContent value="now" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              {nowEntries.map((entry) => (
                <AdminFrostedCard key={entry.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-xs border border-primary-line bg-primary-soft px-2.5 py-0.5 font-mono text-[10px] text-primary-text">
                        {entry.bucket} · #{entry.sortOrder}
                      </span>
                      <h3 className="mt-2 text-base font-semibold text-text-primary">
                        {entry.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                        {entry.detail}
                      </p>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => loadNowForm(entry)}
                        className="h-7 font-mono text-[11px]"
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={deletingNowId === entry.id}
                        onClick={() => void handleDeleteNow(entry.id)}
                        aria-label={`Delete ${entry.title}`}
                        className="h-7 px-2 text-text-muted hover:text-destructive"
                      >
                        {deletingNowId === entry.id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </AdminFrostedCard>
              ))}
            </div>

            <AdminFrostedCard className="lg:col-span-6">
              <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
                <h2 className="text-sm font-semibold text-text-primary">
                  {editingNowId === "new" ? "Add /now Entry" : "Edit /now Entry"}
                </h2>
                {editingNowId !== "new" ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => loadNowForm(null)}
                    className="h-7 font-mono text-[11px]"
                  >
                    New Entry
                  </Button>
                ) : null}
              </div>

              <form onSubmit={handleSaveNow} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <AdminFieldLabel htmlFor="now-bucket" label="Bucket" />
                    <select
                      id="now-bucket"
                      value={nowForm.bucket}
                      onChange={(e) =>
                        setNowForm((prev) => ({
                          ...prev,
                          bucket: e.target.value as AdminNowEntryItem["bucket"],
                        }))
                      }
                      className={ADMIN_SELECT_CLASS}
                    >
                      <option value="Building">Building</option>
                      <option value="Exploring">Exploring</option>
                      <option value="Growing">Growing</option>
                    </select>
                  </div>

                  <div>
                    <AdminFieldLabel htmlFor="now-sort" label="Sort Order" />
                    <Input
                      id="now-sort"
                      type="number"
                      min={0}
                      value={nowForm.sortOrder}
                      onChange={(e) =>
                        setNowForm((prev) => ({
                          ...prev,
                          sortOrder: Number.parseInt(e.target.value, 10) || 0,
                        }))
                      }
                      className="font-mono"
                    />
                  </div>
                </div>

                <BilingualInput
                  id="now-title"
                  label="Focus Title"
                  required
                  valueEn={nowForm.title}
                  valueBn={nowForm.titleBn}
                  onChangeEn={(v) =>
                    setNowForm((prev) => ({ ...prev, title: v }))
                  }
                  onChangeBn={(v) =>
                    setNowForm((prev) => ({ ...prev, titleBn: v }))
                  }
                />

                <BilingualTextarea
                  id="now-detail"
                  label="Detail"
                  required
                  rows={3}
                  valueEn={nowForm.detail}
                  valueBn={nowForm.detailBn}
                  onChangeEn={(v) =>
                    setNowForm((prev) => ({ ...prev, detail: v }))
                  }
                  onChangeBn={(v) =>
                    setNowForm((prev) => ({ ...prev, detailBn: v }))
                  }
                />

                <Button
                  type="submit"
                  size="sm"
                  disabled={savingNow}
                  className="w-full"
                >
                  {savingNow ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Save className="size-3.5" />
                  )}
                  <span>
                    {savingNow
                      ? "Saving..."
                      : editingNowId === "new"
                        ? "Add /now Entry"
                        : "Save Changes"}
                  </span>
                </Button>
              </form>
            </AdminFrostedCard>
          </div>
        </TabsContent>

        <TabsContent value="biography">
          <BiographyEditorCard
            initialBiography={initialBiography}
            defaultTab="community"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
