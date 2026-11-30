"use client";

import * as React from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  AdminFieldLabel,
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ARCHITECTURE_LAYERS } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

export interface AdminExperienceItem {
  id: string;
  organization: string;
  role: string;
  location: string | null;
  periodLabel: string;
  summary: string;
  highlights: string[];
  techStack: string[];
  layersTouched: string[];
  isCurrent: boolean;
  showOnResume: boolean;
  sortOrder: number;
}

function emptyExperienceForm(sortOrder: number) {
  return {
    organization: "",
    role: "",
    location: "Dhaka, Bangladesh",
    periodLabel: "",
    summary: "",
    highlightsText: "",
    techStackText: "Next.js, TypeScript, Prisma, PostgreSQL",
    layersTouched: ["Interface", "API", "Data"] as string[],
    isCurrent: true,
    showOnResume: true,
    sortOrder,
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
  const [form, setForm] = React.useState(() => {
    const first = initialExperiences[0];
    if (!first) return emptyExperienceForm(1);
    return {
      organization: first.organization,
      role: first.role,
      location: first.location ?? "",
      periodLabel: first.periodLabel,
      summary: first.summary,
      highlightsText: first.highlights.join("\n"),
      techStackText: first.techStack.join(", "),
      layersTouched: [...first.layersTouched],
      isCurrent: first.isCurrent,
      showOnResume: first.showOnResume,
      sortOrder: first.sortOrder,
    };
  });
  const [saving, setSaving] = React.useState(false);

  function selectExperience(exp: AdminExperienceItem | null) {
    if (!exp) {
      setEditingId("new");
      setForm(emptyExperienceForm(experiences.length + 1));
      return;
    }
    setEditingId(exp.id);
    setForm({
      organization: exp.organization,
      role: exp.role,
      location: exp.location ?? "",
      periodLabel: exp.periodLabel,
      summary: exp.summary,
      highlightsText: exp.highlights.join("\n"),
      techStackText: exp.techStack.join(", "),
      layersTouched: [...exp.layersTouched],
      isCurrent: exp.isCurrent,
      showOnResume: exp.showOnResume,
      sortOrder: exp.sortOrder,
    });
  }

  function toggleLayer(layer: string) {
    setForm((prev) => {
      const exists = prev.layersTouched.includes(layer);
      const next = exists
        ? prev.layersTouched.filter((l) => l !== layer)
        : [...prev.layersTouched, layer];
      return {
        ...prev,
        layersTouched: next.length > 0 ? next : [layer],
      };
    });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const highlights = form.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const techStack = form.techStackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        organization: form.organization.trim(),
        role: form.role.trim(),
        location: form.location.trim() || null,
        periodLabel: form.periodLabel.trim(),
        summary: form.summary.trim(),
        highlights,
        techStack,
        layersTouched: form.layersTouched,
        isCurrent: form.isCurrent,
        showOnResume: form.showOnResume,
        sortOrder: form.sortOrder,
      };

      const isCreate = editingId === "new";
      const res = await fetch(
        isCreate
          ? "/api/admin/experience"
          : `/api/admin/experience/${editingId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as {
        experience?: AdminExperienceItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };

      if (!res.ok || !data.experience) {
        notify("error", data.error ?? "Failed to save experience entry.");
        return;
      }

      const saved = data.experience;
      setExperiences((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((e) => (e.id === saved.id ? saved : e))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectExperience(saved);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Saved role "${saved.role}" (${saved.periodLabel}).`);
    } catch {
      notify("error", "Network error saving experience entry.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(exp: AdminExperienceItem) {
    try {
      const res = await fetch(`/api/admin/experience/${exp.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };
      if (!res.ok) {
        notify("error", data.error ?? "Failed to delete experience entry.");
        return;
      }
      const remaining = experiences.filter((e) => e.id !== exp.id);
      setExperiences(remaining);
      if (editingId === exp.id) selectExperience(remaining[0] ?? null);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Removed experience entry for ${exp.organization}.`);
    } catch {
      notify("error", "Network error deleting experience entry.");
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="WORK · EXPERIENCE"
        title="Career Path & Roles"
        description="Edit verified engineering roles, exact date periods, highlights, and layers owned across PathTimeline and /resume."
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
                    ? "border-accent bg-accent-soft"
                    : "border-border-subtle bg-surface/80 hover:border-border-strong"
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
                    onClick={() => void handleDelete(exp)}
                    aria-label={`Delete ${exp.organization}`}
                    className="rounded-sm p-1 text-text-muted hover:bg-surface-hover hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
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
                <Save className="size-3.5" />
                <span>{saving ? "Saving..." : "Save Role"}</span>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <AdminFieldLabel htmlFor="exp-org" label="Organization / Track" />
                <Input
                  id="exp-org"
                  value={form.organization}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      organization: e.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div>
                <AdminFieldLabel htmlFor="exp-role" label="Verified Role Title" />
                <Input
                  id="exp-role"
                  value={form.role}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, role: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <AdminFieldLabel
                  htmlFor="exp-period"
                  label="Verified Period"
                  hint="e.g. Aug 2025 – Present"
                />
                <Input
                  id="exp-period"
                  value={form.periodLabel}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      periodLabel: e.target.value,
                    }))
                  }
                  className="font-mono"
                  required
                />
              </div>
              <div>
                <AdminFieldLabel htmlFor="exp-loc" label="Location" />
                <Input
                  id="exp-loc"
                  value={form.location}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                />
              </div>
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
            </div>

            <div>
              <AdminFieldLabel htmlFor="exp-summary" label="Role Summary" />
              <Textarea
                id="exp-summary"
                rows={2}
                value={form.summary}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, summary: e.target.value }))
                }
                required
              />
            </div>

            <div>
              <AdminFieldLabel
                htmlFor="exp-highlights"
                label="Highlights (one bullet per line)"
              />
              <Textarea
                id="exp-highlights"
                rows={4}
                value={form.highlightsText}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    highlightsText: e.target.value,
                  }))
                }
                required
              />
            </div>

            <div>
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
                        "rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors",
                        active
                          ? "border-accent bg-accent-soft text-text-primary"
                          : "border-border-subtle bg-subtle text-text-secondary hover:text-text-primary"
                      )}
                    >
                      {layer}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-sm border border-border-subtle bg-subtle px-3 py-2">
                <span className="text-xs font-medium text-text-primary">
                  Current Role (Active badge)
                </span>
                <Switch
                  checked={form.isCurrent}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, isCurrent: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-sm border border-border-subtle bg-subtle px-3 py-2">
                <span className="text-xs font-medium text-text-primary">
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
