"use client";

import * as React from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  AdminFieldLabel,
  AdminFrostedCard,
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
import { adminFetch } from "@/lib/admin-fetch";
import { ARCHITECTURE_LAYERS } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

export interface AdminExperienceItem {
  id: string;
  organization: string;
  organizationBn: string | null;
  role: string;
  roleBn: string | null;
  location: string | null;
  locationBn: string | null;
  periodLabel: string;
  periodLabelBn: string | null;
  summary: string;
  summaryBn: string | null;
  highlights: string[];
  highlightsBn: string[];
  techStack: string[];
  layersTouched: string[];
  isCurrent: boolean;
  showOnResume: boolean;
  sortOrder: number;
}

function emptyExperienceForm(sortOrder: number) {
  return {
    organization: "",
    organizationBn: "",
    role: "",
    roleBn: "",
    location: "Dhaka, Bangladesh",
    locationBn: "",
    periodLabel: "",
    periodLabelBn: "",
    summary: "",
    summaryBn: "",
    highlightsText: "",
    highlightsBnText: "",
    techStackText: "Next.js, TypeScript, Prisma, PostgreSQL",
    layersTouched: [] as string[],
    isCurrent: true,
    showOnResume: true,
    sortOrder,
  };
}

function toExperienceForm(exp: AdminExperienceItem) {
  return {
    organization: exp.organization,
    organizationBn: exp.organizationBn ?? "",
    role: exp.role,
    roleBn: exp.roleBn ?? "",
    location: exp.location ?? "",
    locationBn: exp.locationBn ?? "",
    periodLabel: exp.periodLabel,
    periodLabelBn: exp.periodLabelBn ?? "",
    summary: exp.summary,
    summaryBn: exp.summaryBn ?? "",
    highlightsText: exp.highlights.join("\n"),
    highlightsBnText: (exp.highlightsBn ?? []).join("\n"),
    techStackText: exp.techStack.join(", "),
    layersTouched: [...exp.layersTouched],
    isCurrent: exp.isCurrent,
    showOnResume: exp.showOnResume,
    sortOrder: exp.sortOrder,
  };
}

export function ExperienceManager({
  initialExperiences,
}: {
  initialExperiences: AdminExperienceItem[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const [experiences, setExperiences] = React.useState(initialExperiences);
  const [editingId, setEditingId] = React.useState<string | "new">(
    initialExperiences[0]?.id ?? "new"
  );
  const [form, setForm] = React.useState(() =>
    initialExperiences[0]
      ? toExperienceForm(initialExperiences[0])
      : emptyExperienceForm(1)
  );
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  function selectExperience(exp: AdminExperienceItem | null) {
    if (!exp) {
      setEditingId("new");
      setForm(emptyExperienceForm(experiences.length + 1));
      return;
    }
    setEditingId(exp.id);
    setForm(toExperienceForm(exp));
  }

  function toggleLayer(layer: string) {
    setForm((prev) => {
      const exists = prev.layersTouched.includes(layer);
      const next = exists
        ? prev.layersTouched.filter((l) => l !== layer)
        : [...prev.layersTouched, layer];
      return {
        ...prev,
        layersTouched: next,
      };
    });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const highlights = form.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const highlightsBn = form.highlightsBnText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const techStack = form.techStackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        organization: form.organization.trim(),
        organizationBn: form.organizationBn.trim() || null,
        role: form.role.trim(),
        roleBn: form.roleBn.trim() || null,
        location: form.location.trim() || null,
        locationBn: form.locationBn.trim() || null,
        periodLabel: form.periodLabel.trim(),
        periodLabelBn: form.periodLabelBn.trim() || null,
        summary: form.summary.trim(),
        summaryBn: form.summaryBn.trim() || null,
        highlights,
        highlightsBn,
        techStack,
        layersTouched: form.layersTouched,
        isCurrent: form.isCurrent,
        showOnResume: form.showOnResume,
        sortOrder: form.sortOrder,
      };

      const isCreate = editingId === "new";
      const result = await adminFetch<{
        experience?: AdminExperienceItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(
        isCreate
          ? "/api/admin/experience"
          : `/api/admin/experience/${editingId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          body: payload,
        }
      );

      if (!result.ok || !result.data.experience) {
        notify(
          "error",
          result.ok ? "Failed to save experience entry." : result.error
        );
        return;
      }

      const saved = result.data.experience;
      setExperiences((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((e) => (e.id === saved.id ? saved : e))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectExperience(saved);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Saved role "${saved.role}" (${saved.periodLabel}).`);
    } catch {
      notify("error", "Unexpected error saving experience entry.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(exp: AdminExperienceItem) {
    if (deletingId) return;
    setDeletingId(exp.id);
    try {
      const result = await adminFetch<{
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(`/api/admin/experience/${exp.id}`, {
        method: "DELETE",
      });
      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      const remaining = experiences.filter((e) => e.id !== exp.id);
      setExperiences(remaining);
      if (editingId === exp.id) selectExperience(remaining[0] ?? null);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Removed experience entry for ${exp.organization}.`);
    } catch {
      notify("error", "Unexpected error deleting experience entry.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="CONTENT · EXPERIENCE"
        title="Career Path & Roles"
        description="Edit engineering roles, exact date periods, bilingual highlights, and layers owned across PathTimeline and /resume."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => selectExperience(null)}
            className="font-mono text-xs"
          >
            <Plus className="size-3.5" />
            <span>Add Role</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {experiences.map((exp) => {
            const active = editingId === exp.id;
            return (
              <div
                key={exp.id}
                className={cn(
                  "rounded-sm border p-3.5 transition-colors",
                  active
                    ? "border-primary-line bg-primary-soft"
                    : "border-line bg-(--cms-well) hover:border-line-strong"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => selectExperience(exp)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="font-mono text-[10px] text-accent tabular-nums">
                      #{exp.sortOrder} · {exp.periodLabel}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-text-primary">
                      {exp.role}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {exp.organization}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(deletingId)}
                    onClick={() => void handleDelete(exp)}
                    aria-label={`Delete ${exp.organization}`}
                    className="rounded-xs p-1 text-muted-foreground hover:bg-surface-hover hover:text-destructive disabled:opacity-40"
                  >
                    {deletingId === exp.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <AdminFrostedCard className="lg:col-span-8">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h2 className="text-sm font-semibold text-text-primary">
                {editingId === "new"
                  ? "Add Experience Role"
                  : `Editing: ${form.organization}`}
              </h2>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                <span>{saving ? "Saving..." : "Save Role"}</span>
              </Button>
            </div>

            <BilingualInput
              id="exp-org"
              label="Organization / Track"
              required
              valueEn={form.organization}
              valueBn={form.organizationBn}
              onChangeEn={(v) =>
                setForm((prev) => ({ ...prev, organization: v }))
              }
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, organizationBn: v }))
              }
            />

            <BilingualInput
              id="exp-role"
              label="Verified Role Title"
              required
              valueEn={form.role}
              valueBn={form.roleBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, role: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, roleBn: v }))}
            />

            <BilingualInput
              id="exp-period"
              label="Verified Period"
              hint="e.g. Aug 2025 – Present"
              required
              valueEn={form.periodLabel}
              valueBn={form.periodLabelBn}
              onChangeEn={(v) =>
                setForm((prev) => ({ ...prev, periodLabel: v }))
              }
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, periodLabelBn: v }))
              }
            />

            <BilingualInput
              id="exp-loc"
              label="Location"
              valueEn={form.location}
              valueBn={form.locationBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, location: v }))}
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, locationBn: v }))
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <AdminFieldLabel htmlFor="exp-sort" label="Sort Order" />
                <Input
                  id="exp-sort"
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      sortOrder: Number.parseInt(e.target.value, 10) || 0,
                    }))
                  }
                  className="font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <AdminFieldLabel
                  htmlFor="exp-stack"
                  label="Technologies"
                  hint="Comma-separated"
                />
                <Input
                  id="exp-stack"
                  value={form.techStackText}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      techStackText: e.target.value,
                    }))
                  }
                  required
                />
              </div>
            </div>

            <BilingualTextarea
              id="exp-summary"
              label="Role Summary"
              required
              rows={2}
              valueEn={form.summary}
              valueBn={form.summaryBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, summary: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, summaryBn: v }))}
            />

            <BilingualListInput
              id="exp-highlights"
              label="Highlights"
              required
              rows={4}
              valueEn={form.highlightsText}
              valueBn={form.highlightsBnText}
              onChangeEn={(v) =>
                setForm((prev) => ({ ...prev, highlightsText: v }))
              }
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, highlightsBnText: v }))
              }
            />

            <div>
              <AdminFieldLabel label="Layers Owned" />
              <div className="flex flex-wrap gap-1.5">
                {ARCHITECTURE_LAYERS.map((layer) => {
                  const active = form.layersTouched.includes(layer);
                  return (
                    <button
                      key={layer}
                      type="button"
                      onClick={() => toggleLayer(layer)}
                      className={cn(
                        "rounded-xs border px-3 py-1 font-mono text-[11px] transition-colors",
                        active
                          ? "border-primary-line bg-primary-soft text-foreground"
                          : "border-line bg-(--cms-well) text-ink-soft hover:text-foreground"
                      )}
                    >
                      {layer}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-sm border border-line bg-(--cms-well) px-3.5 py-2.5">
                <span className="text-xs font-medium text-foreground">
                  Current Role (Active badge)
                </span>
                <Switch
                  checked={form.isCurrent}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, isCurrent: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-sm border border-line bg-(--cms-well) px-3.5 py-2.5">
                <span className="text-xs font-medium text-foreground">
                  Include on /resume
                </span>
                <Switch
                  checked={form.showOnResume}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, showOnResume: checked }))
                  }
                />
              </div>
            </div>
          </form>
        </AdminFrostedCard>
      </div>
    </div>
  );
}
