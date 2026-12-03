"use client";

import * as React from "react";
import { Loader2, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import {
  ADMIN_SELECT_CLASS,
  AdminFieldLabel,
  AdminFrostedCard,
  AdminNestedWell,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import {
  BilingualInput,
  BilingualListInput,
  BilingualTextarea,
} from "@/components/admin/bilingual-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/components/providers/locale-provider";
import { adminFetch } from "@/lib/admin-fetch";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
import {
  SKILL_TIER_META,
  SKILL_TIER_ORDER,
  type SkillTierKey,
} from "@/lib/project-meta";
import { cn } from "@/lib/utils";
import { SKILL_TRACK_ICON_KEYS } from "@/lib/validations";

export interface AdminSkillTrackItem {
  id: string;
  slug: string;
  name: string;
  nameBn: string | null;
  description: string;
  descriptionBn: string | null;
  iconKey: string;
  sortOrder: number;
  isVisible: boolean;
  capabilityCount?: number;
}

export interface AdminCapabilityItem {
  id: string;
  name: string;
  nameBn: string | null;
  tier: SkillTierKey;
  category: string;
  categoryBn: string | null;
  summary: string | null;
  summaryBn: string | null;
  deliverables: string[];
  deliverablesBn: string[];
  sortOrder: number;
  trackId: string | null;
}

const CAPABILITY_CATEGORIES = [
  "Frontend",
  "Motion & 3D",
  "Backend & Data",
  "Tools & Exploration",
  "AI & Agents",
  "Creative & Media",
] as const;

function slugifyTrack(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function CapabilitiesManager({
  initialTracks,
  initialCapabilities,
}: {
  initialTracks: AdminSkillTrackItem[];
  initialCapabilities: AdminCapabilityItem[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const { locale } = useLocale();
  const copy = (text: string) => getAdminCopy(text, locale);
  const [tracks, setTracks] = React.useState(initialTracks);
  const [capabilities, setCapabilities] = React.useState(initialCapabilities);

  const [editingTrackId, setEditingTrackId] = React.useState<string | "new">(
    initialTracks[0]?.id ?? "new"
  );
  const [trackForm, setTrackForm] = React.useState(() => {
    const first = initialTracks[0];
    if (!first) {
      return {
        slug: "",
        name: "",
        nameBn: "",
        description: "",
        descriptionBn: "",
        iconKey: "layers",
        sortOrder: 1,
        isVisible: true,
      };
    }
    return {
      slug: first.slug,
      name: first.name,
      nameBn: first.nameBn ?? "",
      description: first.description,
      descriptionBn: first.descriptionBn ?? "",
      iconKey: first.iconKey,
      sortOrder: first.sortOrder,
      isVisible: first.isVisible,
    };
  });
  const [savingTrack, setSavingTrack] = React.useState(false);
  const [deletingTrackId, setDeletingTrackId] = React.useState<string | null>(
    null
  );

  const [editingCapId, setEditingCapId] = React.useState<string | "new">("new");
  const [capForm, setCapForm] = React.useState<{
    name: string;
    nameBn: string;
    tier: SkillTierKey;
    category: string;
    categoryBn: string;
    summary: string;
    summaryBn: string;
    deliverablesText: string;
    deliverablesBnText: string;
    sortOrder: number;
    trackId: string;
  }>({
    name: "",
    nameBn: "",
    tier: "CORE_STACK",
    category: "Frontend",
    categoryBn: "",
    summary: "",
    summaryBn: "",
    deliverablesText: "",
    deliverablesBnText: "",
    sortOrder: initialCapabilities.length + 1,
    trackId: initialTracks[0]?.id ?? "",
  });
  const [savingCap, setSavingCap] = React.useState(false);
  const [deletingCapId, setDeletingCapId] = React.useState<string | null>(null);

  function selectTrack(track: AdminSkillTrackItem | null) {
    if (!track) {
      setEditingTrackId("new");
      setTrackForm({
        slug: "",
        name: "",
        nameBn: "",
        description: "",
        descriptionBn: "",
        iconKey: "layers",
        sortOrder: tracks.length + 1,
        isVisible: true,
      });
      return;
    }
    setEditingTrackId(track.id);
    setTrackForm({
      slug: track.slug,
      name: track.name,
      nameBn: track.nameBn ?? "",
      description: track.description,
      descriptionBn: track.descriptionBn ?? "",
      iconKey: track.iconKey,
      sortOrder: track.sortOrder,
      isVisible: track.isVisible,
    });
  }

  function selectCapability(cap: AdminCapabilityItem | null) {
    if (!cap) {
      setEditingCapId("new");
      setCapForm({
        name: "",
        nameBn: "",
        tier: "CORE_STACK",
        category: "Frontend",
        categoryBn: "",
        summary: "",
        summaryBn: "",
        deliverablesText: "",
        deliverablesBnText: "",
        sortOrder: capabilities.length + 1,
        trackId: tracks[0]?.id ?? "",
      });
      return;
    }
    setEditingCapId(cap.id);
    setCapForm({
      name: cap.name,
      nameBn: cap.nameBn ?? "",
      tier: cap.tier,
      category: cap.category,
      categoryBn: cap.categoryBn ?? "",
      summary: cap.summary ?? "",
      summaryBn: cap.summaryBn ?? "",
      deliverablesText: (cap.deliverables ?? []).join("\n"),
      deliverablesBnText: (cap.deliverablesBn ?? []).join("\n"),
      sortOrder: cap.sortOrder,
      trackId: cap.trackId ?? "",
    });
  }

  async function handleSaveTrack(event: React.FormEvent) {
    event.preventDefault();
    if (savingTrack) return;
    setSavingTrack(true);
    try {
      const isCreate = editingTrackId === "new";
      const payload = {
        slug: (trackForm.slug || slugifyTrack(trackForm.name)).trim(),
        name: trackForm.name.trim(),
        nameBn: trackForm.nameBn.trim() || null,
        description: trackForm.description.trim(),
        descriptionBn: trackForm.descriptionBn.trim() || null,
        iconKey: trackForm.iconKey,
        sortOrder: trackForm.sortOrder,
        isVisible: trackForm.isVisible,
      };
      const result = await adminFetch<{
        skillTrack?: AdminSkillTrackItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(
        isCreate
          ? "/api/admin/skill-tracks"
          : `/api/admin/skill-tracks/${editingTrackId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          body: payload,
        }
      );

      if (!result.ok || !result.data.skillTrack) {
        notify(
          "error",
          result.ok ? "Failed to save skill track." : result.error
        );
        return;
      }

      const saved = result.data.skillTrack;
      setTracks((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((t) => (t.id === saved.id ? saved : t))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectTrack(saved);
      if (isCreate && !capForm.trackId) {
        setCapForm((prev) => ({ ...prev, trackId: saved.id }));
      }
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Saved skill track "${saved.name}".`);
    } catch {
      notify("error", "Unexpected error saving skill track.");
    } finally {
      setSavingTrack(false);
    }
  }

  async function handleDeleteTrack(track: AdminSkillTrackItem) {
    if (deletingTrackId) return;
    setDeletingTrackId(track.id);
    try {
      const result = await adminFetch<{
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(`/api/admin/skill-tracks/${track.id}`, {
        method: "DELETE",
      });
      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      const nextTracks = tracks.filter((t) => t.id !== track.id);
      setTracks(nextTracks);
      setCapabilities((prev) =>
        prev.map((c) => (c.trackId === track.id ? { ...c, trackId: null } : c))
      );
      if (editingTrackId === track.id) {
        selectTrack(nextTracks[0] ?? null);
      }
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Deleted skill track "${track.name}".`);
    } catch {
      notify("error", "Unexpected error deleting skill track.");
    } finally {
      setDeletingTrackId(null);
    }
  }

  async function handleSaveCapability(event: React.FormEvent) {
    event.preventDefault();
    if (savingCap) return;
    setSavingCap(true);
    try {
      const deliverables = capForm.deliverablesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const deliverablesBn = capForm.deliverablesBnText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const isCreate = editingCapId === "new";
      const payload = {
        name: capForm.name.trim(),
        nameBn: capForm.nameBn.trim() || null,
        tier: capForm.tier,
        category: capForm.category.trim() || "Frontend",
        categoryBn: capForm.categoryBn.trim() || null,
        summary: capForm.summary.trim() || null,
        summaryBn: capForm.summaryBn.trim() || null,
        deliverables,
        deliverablesBn,
        sortOrder: capForm.sortOrder,
        trackId: capForm.trackId.trim() || null,
      };
      const result = await adminFetch<{
        capability?: AdminCapabilityItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(
        isCreate
          ? "/api/admin/capabilities"
          : `/api/admin/capabilities/${editingCapId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          body: payload,
        }
      );

      if (!result.ok || !result.data.capability) {
        notify("error", result.ok ? "Failed to save capability." : result.error);
        return;
      }

      const saved = result.data.capability;
      setCapabilities((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((c) => (c.id === saved.id ? saved : c))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectCapability(null);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Saved capability "${saved.name}".`);
    } catch {
      notify("error", "Unexpected error saving capability.");
    } finally {
      setSavingCap(false);
    }
  }

  async function handleDeleteCapability(item: AdminCapabilityItem) {
    if (deletingCapId) return;
    setDeletingCapId(item.id);
    try {
      const result = await adminFetch<{
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(`/api/admin/capabilities/${item.id}`, {
        method: "DELETE",
      });
      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      setCapabilities((prev) => prev.filter((c) => c.id !== item.id));
      if (editingCapId === item.id) selectCapability(null);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Removed capability "${item.name}".`);
    } catch {
      notify("error", "Unexpected error deleting capability.");
    } finally {
      setDeletingCapId(null);
    }
  }

  return (
    <div className="space-y-6">
      <AdminWorkspaceHeader
        eyebrow="CONTENT · SKILL TRACKS & CAPABILITIES"
        title="Extensible Skill Tracks & Capabilities Matrix"
        description="Manage AI-first and full-stack tracks or add new creative/technical disciplines with full side-by-side EN + বাংলা labels and deliverables."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => selectTrack(null)}
            className="font-mono text-xs"
          >
            <Plus className="size-3.5" />
            <span>Add Skill Track</span>
          </Button>
        }
      />

      {/* Top Band: Extensible Skill Tracks */}
      <AdminFrostedCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary-text" />
            <h2 className="text-sm font-semibold text-foreground">
              {copy(`Disciplines & Skill Tracks (${tracks.length})`)}
            </h2>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">
            Click any track to edit EN + বাংলা copy or visibility
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-6">
            {tracks.map((track) => {
              const active = editingTrackId === track.id;
              const count = capabilities.filter(
                (c) => c.trackId === track.id
              ).length;
              return (
                <div
                  key={track.id}
                  className={cn(
                    "flex flex-col justify-between rounded-sm border p-3.5 transition-colors",
                    active
                      ? "border-primary-line bg-primary-soft"
                      : "border-line bg-(--cms-well) hover:border-line-strong"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => selectTrack(track)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-primary-text">
                        <span>0{track.sortOrder}</span>
                        <span>·</span>
                        <span>{track.iconKey}</span>
                        {!track.isVisible ? (
                          <span className="rounded-xs border border-amber-500/40 px-1.5 py-0.25 text-amber-500">
                            Hidden
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-foreground wrap-anywhere">
                        {track.name}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {track.description}
                      </p>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(deletingTrackId)}
                      onClick={() => void handleDeleteTrack(track)}
                      aria-label={`Delete track ${track.name}`}
                      className="shrink-0 rounded-xs p-1 text-muted-foreground hover:text-destructive disabled:opacity-40"
                    >
                      {deletingTrackId === track.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-line/60 pt-2 font-mono text-[10.5px] text-muted-foreground">
                    <span>/{track.slug}</span>
                    <span>{count} skills</span>
                  </div>
                </div>
              );
            })}
          </div>

          <AdminNestedWell className="p-4 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between border-b border-line pb-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-foreground">
                {copy(editingTrackId === "new" ? "New Skill Track" : "Edit Skill Track")}
              </h3>
              {editingTrackId !== "new" ? (
                <button
                  type="button"
                  onClick={() => selectTrack(null)}
                  className="font-mono text-[11px] text-primary-text hover:underline"
                >
                  + {copy("New Track")}
                </button>
              ) : null}
            </div>

            <form onSubmit={handleSaveTrack} className="space-y-3.5">
              <BilingualInput
                id="trk-name"
                label="Track Name"
                required
                enPlaceholder="e.g. Video Editing"
                valueEn={trackForm.name}
                valueBn={trackForm.nameBn}
                onChangeEn={(v) =>
                  setTrackForm((prev) => ({
                    ...prev,
                    name: v,
                    slug: editingTrackId === "new" ? slugifyTrack(v) : prev.slug,
                  }))
                }
                onChangeBn={(v) =>
                  setTrackForm((prev) => ({ ...prev, nameBn: v }))
                }
              />

              <BilingualTextarea
                id="trk-desc"
                label="Track Description"
                required
                rows={2}
                valueEn={trackForm.description}
                valueBn={trackForm.descriptionBn}
                onChangeEn={(v) =>
                  setTrackForm((prev) => ({ ...prev, description: v }))
                }
                onChangeBn={(v) =>
                  setTrackForm((prev) => ({ ...prev, descriptionBn: v }))
                }
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <AdminFieldLabel htmlFor="trk-slug" label="Slug" />
                  <Input
                    id="trk-slug"
                    value={trackForm.slug}
                    onChange={(e) =>
                      setTrackForm((prev) => ({
                        ...prev,
                        slug: e.target.value.toLowerCase(),
                      }))
                    }
                    className="font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <AdminFieldLabel htmlFor="trk-icon" label="Icon Key" />
                  <select
                    id="trk-icon"
                    value={trackForm.iconKey}
                    onChange={(e) =>
                      setTrackForm((prev) => ({
                        ...prev,
                        iconKey: e.target.value,
                      }))
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    {SKILL_TRACK_ICON_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <AdminFieldLabel htmlFor="trk-sort" label="Sort Order" />
                  <Input
                    id="trk-sort"
                    type="number"
                    min={0}
                    value={trackForm.sortOrder}
                    onChange={(e) =>
                      setTrackForm((prev) => ({
                        ...prev,
                        sortOrder: Number.parseInt(e.target.value, 10) || 0,
                      }))
                    }
                    className="font-mono"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-sm border border-line bg-surface-solid px-3 py-2">
                <span className="text-xs font-medium text-foreground">
                  Visible publicly
                </span>
                <Switch
                  checked={trackForm.isVisible}
                  onCheckedChange={(checked) =>
                    setTrackForm((prev) => ({ ...prev, isVisible: checked }))
                  }
                />
              </label>

              <Button
                type="submit"
                size="sm"
                disabled={savingTrack}
                className="w-full"
              >
                {savingTrack ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                <span>
                  {savingTrack
                    ? copy("Saving...")
                    : editingTrackId === "new"
                      ? copy("Create Skill Track")
                      : copy("Save Track Changes")}
                </span>
              </Button>
            </form>
          </AdminNestedWell>
        </div>
      </AdminFrostedCard>

      {/* Bottom Band: Capabilities by Tier + Side-by-Side Bilingual Capability Form */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          {SKILL_TIER_ORDER.map((tierKey) => {
            const meta = SKILL_TIER_META[tierKey];
            const items = capabilities.filter((c) => c.tier === tierKey);

            return (
              <AdminFrostedCard key={tierKey}>
                <div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2.5">
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                      {meta.index} · {tierKey}
                    </div>
                    <h2 className="text-sm font-semibold text-text-primary">
                      {meta.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-accent tabular-nums">
                    {items.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {items.map((item) => {
                    const track = tracks.find((t) => t.id === item.trackId);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-sm border border-line bg-(--cms-well) px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => selectCapability(item)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="truncate text-xs font-medium text-foreground hover:text-primary-text">
                            {item.name}
                          </div>
                          <div className="truncate font-mono text-[10px] text-muted-foreground">
                            #{item.sortOrder} · {track?.name ?? item.category}
                          </div>
                        </button>

                        <button
                          type="button"
                          disabled={Boolean(deletingCapId)}
                          onClick={() => void handleDeleteCapability(item)}
                          aria-label={`Delete ${item.name}`}
                          className="rounded-xs p-1 text-muted-foreground hover:text-destructive disabled:opacity-40"
                        >
                          {deletingCapId === item.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="size-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </AdminFrostedCard>
            );
          })}
        </div>

        <AdminFrostedCard className="lg:sticky lg:top-[84px] lg:col-span-6">
          <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-text-primary">
              {editingCapId === "new" ? "Add Capability" : "Edit Capability"}
            </h2>
            {editingCapId !== "new" ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => selectCapability(null)}
                className="h-7 font-mono text-[11px]"
              >
                New
              </Button>
            ) : null}
          </div>

          <form onSubmit={handleSaveCapability} className="space-y-4">
            <BilingualInput
              id="cap-name"
              label="Skill / Capability Name"
              required
              valueEn={capForm.name}
              valueBn={capForm.nameBn}
              onChangeEn={(v) =>
                setCapForm((prev) => ({ ...prev, name: v }))
              }
              onChangeBn={(v) =>
                setCapForm((prev) => ({ ...prev, nameBn: v }))
              }
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <AdminFieldLabel
                  htmlFor="cap-track"
                  label="Assigned Skill Track"
                />
                <select
                  id="cap-track"
                  value={capForm.trackId}
                  onChange={(e) =>
                    setCapForm((prev) => ({ ...prev, trackId: e.target.value }))
                  }
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="">Unassigned</option>
                  {tracks.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <AdminFieldLabel htmlFor="cap-tier" label="Skill Tier" />
                <select
                  id="cap-tier"
                  value={capForm.tier}
                  onChange={(e) =>
                    setCapForm((prev) => ({
                      ...prev,
                      tier: e.target.value as SkillTierKey,
                    }))
                  }
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="CORE_STACK">{copy("Core Stack")}</option>
                  <option value="PROJECT_EXPERIENCE">{copy("Project Experience")}</option>
                  <option value="CURRENTLY_EXPLORING">{copy("Currently Exploring")}</option>
                </select>
              </div>

              <div>
                <AdminFieldLabel htmlFor="cap-sort" label="Sort Order" />
                <Input
                  id="cap-sort"
                  type="number"
                  min={0}
                  value={capForm.sortOrder}
                  onChange={(e) =>
                    setCapForm((prev) => ({
                      ...prev,
                      sortOrder: Number.parseInt(e.target.value, 10) || 0,
                    }))
                  }
                  className="font-mono"
                />
              </div>
            </div>

            <BilingualInput
              id="cap-category"
              label="Group / Category"
              required
              valueEn={capForm.category}
              valueBn={capForm.categoryBn}
              onChangeEn={(v) =>
                setCapForm((prev) => ({ ...prev, category: v }))
              }
              onChangeBn={(v) =>
                setCapForm((prev) => ({ ...prev, categoryBn: v }))
              }
            />
            <div className="-mt-2 flex flex-wrap gap-1">
              {CAPABILITY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setCapForm((prev) => ({ ...prev, category: cat }))
                  }
                  className={cn(
                    "rounded-xs border px-1.5 py-0.5 font-mono text-[10px] transition-colors",
                    capForm.category === cat
                      ? "border-primary-line bg-primary-soft text-primary-text"
                      : "border-line bg-(--cms-well) text-muted-foreground hover:text-foreground"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <BilingualTextarea
              id="cap-summary"
              label="Capability Summary (optional)"
              rows={2}
              valueEn={capForm.summary}
              valueBn={capForm.summaryBn}
              onChangeEn={(v) =>
                setCapForm((prev) => ({ ...prev, summary: v }))
              }
              onChangeBn={(v) =>
                setCapForm((prev) => ({ ...prev, summaryBn: v }))
              }
            />

            <BilingualListInput
              id="cap-deliverables"
              label="Deliverables (optional)"
              rows={2}
              valueEn={capForm.deliverablesText}
              valueBn={capForm.deliverablesBnText}
              onChangeEn={(v) =>
                setCapForm((prev) => ({ ...prev, deliverablesText: v }))
              }
              onChangeBn={(v) =>
                setCapForm((prev) => ({ ...prev, deliverablesBnText: v }))
              }
            />

            <Button
              type="submit"
              size="sm"
              disabled={savingCap}
              className="w-full"
            >
              {savingCap ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              <span>
                {savingCap
                  ? "Saving..."
                  : editingCapId === "new"
                    ? "Add Capability"
                    : "Save Changes"}
              </span>
            </Button>
          </form>
        </AdminFrostedCard>
      </div>
    </div>
  );
}
