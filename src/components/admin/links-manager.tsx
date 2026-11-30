"use client";

import * as React from "react";
import { ArrowUpRight, Save, Trash2 } from "lucide-react";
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

export interface AdminProfileLinkItem {
  id: string;
  label: string;
  handle: string;
  description: string;
  url: string;
  category: "Work" | "Social";
  iconKey: "github" | "linkedin" | "facebook" | "globe" | "mail";
  featured: boolean;
  sortOrder: number;
}

const EMPTY_LINK = (sortOrder: number): Omit<AdminProfileLinkItem, "id"> => ({
  label: "",
  handle: "",
  description: "",
  url: "",
  category: "Work",
  iconKey: "globe",
  featured: false,
  sortOrder,
});

export function LinksManager({
  initialLinks,
}: {
  initialLinks: AdminProfileLinkItem[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const [links, setLinks] = React.useState(initialLinks);
  const [editingId, setEditingId] = React.useState<string | "new">("new");
  const [form, setForm] = React.useState(() =>
    EMPTY_LINK(initialLinks.length + 1)
  );
  const [saving, setSaving] = React.useState(false);

  function selectLink(link: AdminProfileLinkItem | null) {
    if (!link) {
      setEditingId("new");
      setForm(EMPTY_LINK(links.length + 1));
      return;
    }
    setEditingId(link.id);
    setForm({
      label: link.label,
      handle: link.handle,
      description: link.description,
      url: link.url,
      category: link.category,
      iconKey: link.iconKey,
      featured: link.featured,
      sortOrder: link.sortOrder,
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const isCreate = editingId === "new";
      const res = await fetch(
        isCreate ? "/api/admin/links" : `/api/admin/links/${editingId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = (await res.json()) as {
        link?: AdminProfileLinkItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };

      if (!res.ok || !data.link) {
        notify("error", data.error ?? "Failed to save profile link.");
        return;
      }

      const saved = data.link;
      setLinks((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((l) => (l.id === saved.id ? saved : l))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectLink(null);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Saved link "${saved.label}".`);
    } catch {
      notify("error", "Network error saving profile link.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/links/${id}`, { method: "DELETE" });
      const data = (await res.json()) as {
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };
      if (!res.ok) {
        notify("error", data.error ?? "Failed to delete profile link.");
        return;
      }
      setLinks((prev) => prev.filter((l) => l.id !== id));
      if (editingId === id) selectLink(null);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", "Removed profile link.");
    } catch {
      notify("error", "Network error removing profile link.");
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="LINKS · PROFILE DIRECTORY"
        title="Verified Profile & Deployment Links"
        description="Manage curated outbound links shown on /links, the Contact card, and the global Site Footer."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-7">
          {links.map((link) => (
            <AdminFrostedCard key={link.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] text-text-muted tabular-nums">
                      #{link.sortOrder}
                    </span>
                    <span className="text-sm font-semibold text-text-primary">
                      {link.label}
                    </span>
                    <span className="rounded-sm border border-border-subtle bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-text-secondary">
                      {link.category}
                    </span>
                    {link.featured && (
                      <span className="rounded-sm border border-accent/40 bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] text-accent">
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex items-center gap-1.5 font-mono text-xs text-text-muted">
                    <span>{link.handle}</span>
                    <ArrowUpRight className="size-3" />
                  </div>

                  <p className="mt-1 text-xs text-text-secondary">
                    {link.description}
                  </p>
                </div>

                <div className="flex shrink-0 gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => selectLink(link)}
                    className="h-7 font-mono text-[11px]"
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => void handleDelete(link.id)}
                    aria-label={`Delete ${link.label}`}
                    className="h-7 px-2 text-text-muted hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </AdminFrostedCard>
          ))}
        </div>

        <AdminFrostedCard className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="text-sm font-semibold text-text-primary">
              {editingId === "new" ? "Add Profile Link" : "Edit Profile Link"}
            </h2>
            {editingId !== "new" && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => selectLink(null)}
                className="h-7 font-mono text-[11px]"
              >
                New Link
              </Button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <AdminFieldLabel htmlFor="lnk-label" label="Label" />
                <Input
                  id="lnk-label"
                  value={form.label}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, label: e.target.value }))
                  }
                  required
                />
              </div>

              <div>
                <AdminFieldLabel htmlFor="lnk-handle" label="Handle / Host" />
                <Input
                  id="lnk-handle"
                  value={form.handle}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, handle: e.target.value }))
                  }
                  className="font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <AdminFieldLabel
                htmlFor="lnk-url"
                label="Destination URL"
                hint="https:// or mailto:"
              />
              <Input
                id="lnk-url"
                value={form.url}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, url: e.target.value }))
                }
                className="font-mono"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <AdminFieldLabel htmlFor="lnk-cat" label="Category" />
                <select
                  id="lnk-cat"
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      category: e.target.value as AdminProfileLinkItem["category"],
                    }))
                  }
                  className="h-9 w-full rounded-sm border border-border-strong bg-surface px-2.5 text-sm text-text-primary outline-none focus-visible:border-accent"
                >
                  <option value="Work">Work</option>
                  <option value="Social">Social</option>
                </select>
              </div>

              <div>
                <AdminFieldLabel htmlFor="lnk-icon" label="Icon" />
                <select
                  id="lnk-icon"
                  value={form.iconKey}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      iconKey: e.target.value as AdminProfileLinkItem["iconKey"],
                    }))
                  }
                  className="h-9 w-full rounded-sm border border-border-strong bg-surface px-2.5 text-sm text-text-primary outline-none focus-visible:border-accent"
                >
                  <option value="github">GitHub</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="facebook">Facebook</option>
                  <option value="globe">Globe</option>
                  <option value="mail">Mail</option>
                </select>
              </div>

              <div>
                <AdminFieldLabel htmlFor="lnk-sort" label="Order" />
                <Input
                  id="lnk-sort"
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
              <AdminFieldLabel htmlFor="lnk-desc" label="Description" />
              <Textarea
                id="lnk-desc"
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="flex items-center justify-between rounded-sm border border-border-subtle bg-subtle px-3 py-2">
              <span className="text-xs font-medium text-text-primary">
                Featured Highlight
              </span>
              <Switch
                checked={form.featured}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, featured: checked }))
                }
              />
            </div>

            <Button type="submit" size="sm" disabled={saving} className="w-full">
              <Save className="size-3.5" />
              <span>
                {saving
                  ? "Saving..."
                  : editingId === "new"
                    ? "Create Profile Link"
                    : "Save Profile Link"}
              </span>
            </Button>
          </form>
        </AdminFrostedCard>
      </div>
    </div>
  );
}
