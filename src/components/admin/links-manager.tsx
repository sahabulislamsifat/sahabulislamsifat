"use client";

import * as React from "react";
import { ArrowUpRight, Loader2, Save, Trash2 } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { adminFetch } from "@/lib/admin-fetch";

export interface AdminProfileLinkItem {
  id: string;
  label: string;
  labelBn: string | null;
  handle: string;
  description: string;
  descriptionBn: string | null;
  url: string;
  category: "Work" | "Social";
  iconKey: "github" | "linkedin" | "facebook" | "globe" | "mail" | "whatsapp";
  featured: boolean;
  sortOrder: number;
}

const EMPTY_LINK = (sortOrder: number) => ({
  label: "",
  labelBn: "",
  handle: "",
  description: "",
  descriptionBn: "",
  url: "",
  category: "Work" as AdminProfileLinkItem["category"],
  iconKey: "globe" as AdminProfileLinkItem["iconKey"],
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
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  function selectLink(link: AdminProfileLinkItem | null) {
    if (!link) {
      setEditingId("new");
      setForm(EMPTY_LINK(links.length + 1));
      return;
    }
    setEditingId(link.id);
    setForm({
      label: link.label,
      labelBn: link.labelBn ?? "",
      handle: link.handle,
      description: link.description,
      descriptionBn: link.descriptionBn ?? "",
      url: link.url,
      category: link.category,
      iconKey: link.iconKey,
      featured: link.featured,
      sortOrder: link.sortOrder,
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const isCreate = editingId === "new";
      const payload = {
        label: form.label.trim(),
        labelBn: form.labelBn.trim() || null,
        handle: form.handle.trim(),
        description: form.description.trim(),
        descriptionBn: form.descriptionBn.trim() || null,
        url: form.url.trim(),
        category: form.category,
        iconKey: form.iconKey,
        featured: form.featured,
        sortOrder: form.sortOrder,
      };
      const result = await adminFetch<{
        link?: AdminProfileLinkItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(isCreate ? "/api/admin/links" : `/api/admin/links/${editingId}`, {
        method: isCreate ? "POST" : "PATCH",
        body: payload,
      });

      if (!result.ok || !result.data.link) {
        notify(
          "error",
          result.ok ? "Failed to save profile link." : result.error
        );
        return;
      }

      const saved = result.data.link;
      setLinks((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((l) => (l.id === saved.id ? saved : l))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectLink(null);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Saved link "${saved.label}".`);
    } catch {
      notify("error", "Unexpected error saving profile link.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    try {
      const result = await adminFetch<{
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(`/api/admin/links/${id}`, { method: "DELETE" });

      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      setLinks((prev) => prev.filter((l) => l.id !== id));
      if (editingId === id) selectLink(null);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", "Removed profile link.");
    } catch {
      notify("error", "Unexpected error removing profile link.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="SITE & IDENTITY · LINKS & SOCIAL"
        title="Verified Profile & Deployment Links"
        description="Manage curated outbound links shown on /links, the Contact card, and the global Site Footer with EN + বাংলা labels."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-6">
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
                    {link.labelBn ? (
                      <span className="font-bengali text-xs text-muted-foreground">
                        ({link.labelBn})
                      </span>
                    ) : null}
                    <span className="rounded-xs border border-line bg-(--cms-well) px-2 py-0.5 font-mono text-[10px] text-ink-soft">
                      {link.category}
                    </span>
                    {link.featured ? (
                      <span className="rounded-xs border border-primary-line bg-primary-soft px-2 py-0.5 font-mono text-[10px] text-primary-text">
                        Featured
                      </span>
                    ) : null}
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
                    disabled={deletingId === link.id}
                    onClick={() => void handleDelete(link.id)}
                    aria-label={`Delete ${link.label}`}
                    className="h-7 px-2 text-text-muted hover:text-destructive"
                  >
                    {deletingId === link.id ? (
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
              {editingId === "new" ? "Add Profile Link" : "Edit Profile Link"}
            </h2>
            {editingId !== "new" ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => selectLink(null)}
                className="h-7 font-mono text-[11px]"
              >
                New Link
              </Button>
            ) : null}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <BilingualInput
              id="lnk-label"
              label="Link Label"
              required
              valueEn={form.label}
              valueBn={form.labelBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, label: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, labelBn: v }))}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                  className={ADMIN_SELECT_CLASS}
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
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="github">GitHub</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="facebook">Facebook</option>
                  <option value="whatsapp">WhatsApp</option>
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

            <BilingualTextarea
              id="lnk-desc"
              label="Description"
              required
              rows={2}
              valueEn={form.description}
              valueBn={form.descriptionBn}
              onChangeEn={(v) =>
                setForm((prev) => ({ ...prev, description: v }))
              }
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, descriptionBn: v }))
              }
            />

            <div className="flex items-center justify-between rounded-sm border border-line bg-(--cms-well) px-3.5 py-2.5">
              <span className="text-xs font-medium text-foreground">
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
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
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
