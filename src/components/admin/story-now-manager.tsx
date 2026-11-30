"use client";

import * as React from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  AdminFieldLabel,
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { MarkdownProse } from "@/components/shared/markdown-prose";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface AdminStoryChapterItem {
  id: string;
  chapterNumber: number;
  eyebrow: string;
  title: string;
  bodyMd: string;
  takeawayLabel: string;
  takeawayQuote: string;
}

export interface AdminNowEntryItem {
  id: string;
  bucket: "Building" | "Exploring" | "Growing";
  title: string;
  detail: string;
  sortOrder: number;
}

export function StoryNowManager({
  initialChapters,
  initialNowEntries,
}: {
  initialChapters: AdminStoryChapterItem[];
  initialNowEntries: AdminNowEntryItem[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const [chapters, setChapters] = React.useState(initialChapters);
  const [nowEntries, setNowEntries] = React.useState(initialNowEntries);

  // Story chapter form state
  const [selectedChapterId, setSelectedChapterId] = React.useState(
    initialChapters[0]?.id ?? "new"
  );
  const activeChapter =
    chapters.find((c) => c.id === selectedChapterId) ?? null;

  const [chapterForm, setChapterForm] = React.useState<{
    chapterNumber: number;
    eyebrow: string;
    title: string;
    bodyMd: string;
    takeawayLabel: string;
    takeawayQuote: string;
  }>(() =>
    activeChapter
      ? { ...activeChapter }
      : {
          chapterNumber: chapters.length + 1,
          eyebrow: "01 / NEW CHAPTER",
          title: "",
          bodyMd: "",
          takeawayLabel: "What stayed with me",
          takeawayQuote: "",
        }
  );
  const [savingChapter, setSavingChapter] = React.useState(false);

  function selectChapter(id: string | "new") {
    setSelectedChapterId(id);
    if (id === "new") {
      setChapterForm({
        chapterNumber: Math.min(4, chapters.length + 1),
        eyebrow: `0${Math.min(4, chapters.length + 1)} / CHAPTER`,
        title: "",
        bodyMd: "",
        takeawayLabel: "What stayed with me",
        takeawayQuote: "",
      });
      return;
    }
    const found = chapters.find((c) => c.id === id);
    if (found) setChapterForm({ ...found });
  }

  async function handleSaveChapter(event: React.FormEvent) {
    event.preventDefault();
    setSavingChapter(true);
    try {
      const isCreate = selectedChapterId === "new";
      const url = isCreate
        ? "/api/admin/story"
        : `/api/admin/story/${selectedChapterId}`;
      const method = isCreate ? "POST" : "PATCH";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(chapterForm),
      });
      const data = (await response.json()) as {
        chapter?: AdminStoryChapterItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };

      if (!response.ok || !data.chapter) {
        notify("error", data.error ?? "Failed to save story chapter.");
        return;
      }

      const saved = data.chapter;
      setChapters((prev) => {
        const next = isCreate
          ? [...prev, saved]
          : prev.map((c) => (c.id === saved.id ? saved : c));
        return next.sort((a, b) => a.chapterNumber - b.chapterNumber);
      });
      setSelectedChapterId(saved.id);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Saved Story Chapter 0${saved.chapterNumber}.`);
    } catch {
      notify("error", "Network error saving story chapter.");
    } finally {
      setSavingChapter(false);
    }
  }

  // Now entry form state
  const [editingNowId, setEditingNowId] = React.useState<string | "new">("new");
  const [nowForm, setNowForm] = React.useState<{
    bucket: "Building" | "Exploring" | "Growing";
    title: string;
    detail: string;
    sortOrder: number;
  }>({
    bucket: "Building",
    title: "",
    detail: "",
    sortOrder: initialNowEntries.length + 1,
  });
  const [savingNow, setSavingNow] = React.useState(false);

  function loadNowForm(entry: AdminNowEntryItem | null) {
    if (!entry) {
      setEditingNowId("new");
      setNowForm({
        bucket: "Building",
        title: "",
        detail: "",
        sortOrder: nowEntries.length + 1,
      });
      return;
    }
    setEditingNowId(entry.id);
    setNowForm({
      bucket: entry.bucket,
      title: entry.title,
      detail: entry.detail,
      sortOrder: entry.sortOrder,
    });
  }

  async function handleSaveNow(event: React.FormEvent) {
    event.preventDefault();
    setSavingNow(true);
    try {
      const isCreate = editingNowId === "new";
      const response = await fetch(
        isCreate ? "/api/admin/now" : `/api/admin/now/${editingNowId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(nowForm),
        }
      );
      const data = (await response.json()) as {
        entry?: AdminNowEntryItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };

      if (!response.ok || !data.entry) {
        notify("error", data.error ?? "Failed to save /now entry.");
        return;
      }

      const saved = data.entry;
      setNowEntries((prev) => {
        const next = isCreate
          ? [...prev, saved]
          : prev.map((e) => (e.id === saved.id ? saved : e));
        return next.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      loadNowForm(null);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Saved /now focus entry "${saved.title}".`);
    } catch {
      notify("error", "Network error saving /now entry.");
    } finally {
      setSavingNow(false);
    }
  }

  async function handleDeleteNow(id: string) {
    try {
      const response = await fetch(`/api/admin/now/${id}`, { method: "DELETE" });
      const data = (await response.json()) as {
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };
      if (!response.ok) {
        notify("error", data.error ?? "Failed to delete /now entry.");
        return;
      }
      setNowEntries((prev) => prev.filter((e) => e.id !== id));
      if (editingNowId === id) loadNowForm(null);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", "Removed /now entry.");
    } catch {
      notify("error", "Network error removing /now entry.");
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="IDENTITY · STORY & NOW"
        title="Editorial Narrative & Living Focus"
        description="Edit the 4 structured chapters presented at /story and manage Building / Exploring / Growing updates displayed at /now."
      />

      <Tabs defaultValue="story" className="space-y-4">
        <TabsList>
          <TabsTrigger value="story">Story Chapters ({chapters.length})</TabsTrigger>
          <TabsTrigger value="now">Now Entries ({nowEntries.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="story" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Chapter Selector List */}
            <AdminFrostedCard className="space-y-2 lg:col-span-4">
              <div className="flex items-center justify-between pb-2">
                <span className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                  Chapters (01 / 04)
                </span>
                {chapters.length < 4 && (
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
                )}
              </div>

              {chapters.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => selectChapter(chapter.id)}
                  className={cn(
                    "w-full rounded-sm border px-3 py-2.5 text-left transition-colors",
                    selectedChapterId === chapter.id
                      ? "border-accent bg-accent-soft text-text-primary"
                      : "border-border-subtle bg-subtle/60 text-text-secondary hover:text-text-primary"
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

            {/* Chapter Editor */}
            <AdminFrostedCard className="lg:col-span-8">
              <form onSubmit={handleSaveChapter} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <AdminFieldLabel
                      htmlFor="ch-num"
                      label="Chapter # (1-4)"
                    />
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
                  <div className="sm:col-span-2">
                    <AdminFieldLabel htmlFor="ch-eyebrow" label="Eyebrow" />
                    <Input
                      id="ch-eyebrow"
                      value={chapterForm.eyebrow}
                      onChange={(e) =>
                        setChapterForm((prev) => ({
                          ...prev,
                          eyebrow: e.target.value,
                        }))
                      }
                      className="font-mono"
                      required
                    />
                  </div>
                </div>

                <div>
                  <AdminFieldLabel htmlFor="ch-title" label="Chapter Heading" />
                  <Input
                    id="ch-title"
                    value={chapterForm.title}
                    onChange={(e) =>
                      setChapterForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div>
                  <Tabs defaultValue="write">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-text-primary">
                        Chapter Markdown Narrative
                      </span>
                      <TabsList className="h-7">
                        <TabsTrigger value="write" className="text-xs">
                          Write
                        </TabsTrigger>
                        <TabsTrigger value="preview" className="text-xs">
                          Preview
                        </TabsTrigger>
                      </TabsList>
                    </div>
                    <TabsContent value="write">
                      <Textarea
                        rows={7}
                        value={chapterForm.bodyMd}
                        onChange={(e) =>
                          setChapterForm((prev) => ({
                            ...prev,
                            bodyMd: e.target.value,
                          }))
                        }
                        required
                      />
                    </TabsContent>
                    <TabsContent value="preview">
                      <div className="min-h-40 rounded-sm border border-border-subtle bg-subtle p-4">
                        <MarkdownProse content={chapterForm.bodyMd} />
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <AdminFieldLabel
                      htmlFor="ch-takeaway-label"
                      label="Reflection Label"
                    />
                    <Input
                      id="ch-takeaway-label"
                      value={chapterForm.takeawayLabel}
                      onChange={(e) =>
                        setChapterForm((prev) => ({
                          ...prev,
                          takeawayLabel: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <AdminFieldLabel
                      htmlFor="ch-takeaway-quote"
                      label="Pullout Reflection Quote"
                    />
                    <Input
                      id="ch-takeaway-quote"
                      value={chapterForm.takeawayQuote}
                      onChange={(e) =>
                        setChapterForm((prev) => ({
                          ...prev,
                          takeawayQuote: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" size="sm" disabled={savingChapter}>
                    <Save className="size-3.5" />
                    <span>{savingChapter ? "Saving..." : "Save Chapter"}</span>
                  </Button>
                </div>
              </form>
            </AdminFrostedCard>
          </div>
        </TabsContent>

        <TabsContent value="now" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Existing Entries */}
            <div className="space-y-3 lg:col-span-7">
              {nowEntries.map((entry) => (
                <AdminFrostedCard key={entry.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-sm border border-accent/40 bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent">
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
                        onClick={() => void handleDeleteNow(entry.id)}
                        aria-label={`Delete ${entry.title}`}
                        className="h-7 px-2 text-text-muted hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </AdminFrostedCard>
              ))}
            </div>

            {/* Create / Update Form */}
            <AdminFrostedCard className="lg:col-span-5">
              <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
                <h2 className="text-sm font-semibold text-text-primary">
                  {editingNowId === "new" ? "Add /now Entry" : "Edit /now Entry"}
                </h2>
                {editingNowId !== "new" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => loadNowForm(null)}
                    className="h-7 font-mono text-[11px]"
                  >
                    New Entry
                  </Button>
                )}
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
                      className="h-9 w-full rounded-sm border border-border-strong bg-surface px-3 text-sm text-text-primary outline-none focus-visible:border-accent"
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

                <div>
                  <AdminFieldLabel htmlFor="now-title" label="Title" />
                  <Input
                    id="now-title"
                    value={nowForm.title}
                    onChange={(e) =>
                      setNowForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    required
                  />
                </div>

                <div>
                  <AdminFieldLabel htmlFor="now-detail" label="Detail" />
                  <Textarea
                    id="now-detail"
                    rows={3}
                    value={nowForm.detail}
                    onChange={(e) =>
                      setNowForm((prev) => ({
                        ...prev,
                        detail: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <Button
                  type="submit"
                  size="sm"
                  disabled={savingNow}
                  className="w-full"
                >
                  <Save className="size-3.5" />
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
      </Tabs>
    </div>
  );
}
