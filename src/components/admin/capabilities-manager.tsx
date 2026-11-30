"use client";

import * as React from "react";
import { Save, Trash2 } from "lucide-react";
import {
  AdminFieldLabel,
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SKILL_TIER_META,
  SKILL_TIER_ORDER,
  type SkillTierKey,
} from "@/lib/project-meta";

export interface AdminCapabilityItem {
  id: string;
  name: string;
  tier: SkillTierKey;
  category: string;
  sortOrder: number;
}

const CAPABILITY_CATEGORIES = [
  "Frontend",
  "Motion & 3D",
  "Backend & Data",
  "Tools & Exploration",
] as const;

export function CapabilitiesManager({
  initialCapabilities,
}: {
  initialCapabilities: AdminCapabilityItem[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const [capabilities, setCapabilities] = React.useState(initialCapabilities);
  const [editingId, setEditingId] = React.useState<string | "new">("new");
  const [form, setForm] = React.useState<{
    name: string;
    tier: SkillTierKey;
    category: string;
    sortOrder: number;
  }>({
    name: "",
    tier: "CORE_STACK",
    category: "Frontend",
    sortOrder: initialCapabilities.length + 1,
  });
  const [saving, setSaving] = React.useState(false);

  function selectCapability(cap: AdminCapabilityItem | null) {
    if (!cap) {
      setEditingId("new");
      setForm({
        name: "",
        tier: "CORE_STACK",
        category: "Frontend",
        sortOrder: capabilities.length + 1,
      });
      return;
    }
    setEditingId(cap.id);
    setForm({
      name: cap.name,
      tier: cap.tier,
      category: cap.category,
      sortOrder: cap.sortOrder,
    });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const isCreate = editingId === "new";
      const res = await fetch(
        isCreate
          ? "/api/admin/capabilities"
          : `/api/admin/capabilities/${editingId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = (await res.json()) as {
        capability?: AdminCapabilityItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };

      if (!res.ok || !data.capability) {
        notify("error", data.error ?? "Failed to save capability.");
        return;
      }

      const saved = data.capability;
      setCapabilities((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((c) => (c.id === saved.id ? saved : c))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectCapability(null);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Saved capability "${saved.name}".`);
    } catch {
      notify("error", "Network error saving capability.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: AdminCapabilityItem) {
    try {
      const res = await fetch(`/api/admin/capabilities/${item.id}`, {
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
        notify("error", data.error ?? "Failed to remove capability.");
        return;
      }
      setCapabilities((prev) => prev.filter((c) => c.id !== item.id));
      if (editingId === item.id) selectCapability(null);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Removed capability "${item.name}".`);
    } catch {
      notify("error", "Network error deleting capability.");
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="WORK · CAPABILITIES"
        title="3-Tier Capabilities Matrix"
        description="Maintain honest skill tiering across Core Stack, Project Experience, and Currently Exploring displayed on /story, /resume, and Terminal."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Grouped 3 Tiers */}
        <div className="space-y-4 lg:col-span-8">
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
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-sm border border-border-subtle bg-subtle px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => selectCapability(item)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-xs font-medium text-text-primary hover:text-accent">
                          {item.name}
                        </div>
                        <div className="font-mono text-[10px] text-text-muted">
                          #{item.sortOrder} · {item.category}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-sm p-1 text-text-muted hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </AdminFrostedCard>
            );
          })}
        </div>

        {/* Add / Edit Card */}
        <AdminFrostedCard className="lg:sticky lg:top-20 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-text-primary">
              {editingId === "new" ? "Add Capability" : "Edit Capability"}
            </h2>
            {editingId !== "new" && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => selectCapability(null)}
                className="h-7 font-mono text-[11px]"
              >
                New
              </Button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <AdminFieldLabel htmlFor="cap-name" label="Technology / Focus Name" />
              <Input
                id="cap-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>

            <div>
              <AdminFieldLabel htmlFor="cap-tier" label="Skill Tier" />
              <select
                id="cap-tier"
                value={form.tier}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    tier: e.target.value as SkillTierKey,
                  }))
                }
                className="h-9 w-full rounded-sm border border-border-strong bg-surface px-2.5 text-sm text-text-primary outline-none focus-visible:border-accent"
              >
                <option value="CORE_STACK">Core Stack (Daily Use)</option>
                <option value="PROJECT_EXPERIENCE">Project Experience</option>
                <option value="CURRENTLY_EXPLORING">Currently Exploring</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <AdminFieldLabel htmlFor="cap-cat" label="Group" />
                <select
                  id="cap-cat"
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="h-9 w-full rounded-sm border border-border-strong bg-surface px-2.5 text-sm text-text-primary outline-none focus-visible:border-accent"
                >
                  {CAPABILITY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <AdminFieldLabel htmlFor="cap-sort" label="Sort Order" />
                <Input
                  id="cap-sort"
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

            <Button type="submit" size="sm" disabled={saving} className="w-full">
              <Save className="size-3.5" />
              <span>
                {saving
                  ? "Saving..."
                  : editingId === "new"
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
