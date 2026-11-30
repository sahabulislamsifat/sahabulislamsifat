"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import {
  AdminFieldLabel,
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import type { MediaOption } from "@/components/admin/site-config-editors";
import { MarkdownProse } from "@/components/shared/markdown-prose";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ARCHITECTURE_LAYERS,
  PROJECT_CATEGORY_LABEL,
  type PreviewVariant,
  type ProjectCategory,
} from "@/lib/project-meta";
import { cn } from "@/lib/utils";

export interface AdminProjectItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  overview: string;
  role: string;
  category: ProjectCategory;
  statusLabel: string;
  previewVariant: PreviewVariant;
  liveUrl: string | null;
  repoUrl: string | null;
  techStack: string[];
  layersTouched: string[];
  caseStudyMd: string;
  featured: boolean;
  isPublished: boolean;
  sortOrder: number;
  coverMediaId: string | null;
}

function emptyProjectForm(sortOrder: number) {
  return {
    slug: "",
    title: "",
    tagline: "",
    overview: "",
    role: "",
    category: "FULL_STACK" as ProjectCategory,
    statusLabel: "Live",
    previewVariant: "booking" as PreviewVariant,
    liveUrl: "",
    repoUrl: "",
    techStackText: "Next.js, TypeScript, Prisma, PostgreSQL",
    layersTouched: ["Interface", "API", "Data"] as string[],
    caseStudyMd: "## Overview\n",
    featured: true,
    isPublished: true,
    sortOrder,
    coverMediaId: "",
  };
}

export function ProjectsManager({
  initialProjects,
  mediaOptions,
}: {
  initialProjects: AdminProjectItem[];
  mediaOptions: MediaOption[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const [projects, setProjects] = React.useState(initialProjects);
  const [editingId, setEditingId] = React.useState<string | "new">(
    initialProjects[0]?.id ?? "new"
  );
  const [form, setForm] = React.useState(() => {
    const first = initialProjects[0];
    if (!first) return emptyProjectForm(1);
    return {
      slug: first.slug,
      title: first.title,
      tagline: first.tagline,
      overview: first.overview,
      role: first.role,
      category: first.category,
      statusLabel: first.statusLabel,
      previewVariant: first.previewVariant,
      liveUrl: first.liveUrl ?? "",
      repoUrl: first.repoUrl ?? "",
      techStackText: first.techStack.join(", "),
      layersTouched: first.layersTouched,
      caseStudyMd: first.caseStudyMd,
      featured: first.featured,
      isPublished: first.isPublished,
      sortOrder: first.sortOrder,
      coverMediaId: first.coverMediaId ?? "",
    };
  });
  const [saving, setSaving] = React.useState(false);

  function selectProject(project: AdminProjectItem | null) {
    if (!project) {
      setEditingId("new");
      setForm(emptyProjectForm(projects.length + 1));
      return;
    }
    setEditingId(project.id);
    setForm({
      slug: project.slug,
      title: project.title,
      tagline: project.tagline,
      overview: project.overview,
      role: project.role,
      category: project.category,
      statusLabel: project.statusLabel,
      previewVariant: project.previewVariant,
      liveUrl: project.liveUrl ?? "",
      repoUrl: project.repoUrl ?? "",
      techStackText: project.techStack.join(", "),
      layersTouched: [...project.layersTouched],
      caseStudyMd: project.caseStudyMd,
      featured: project.featured,
      isPublished: project.isPublished,
      sortOrder: project.sortOrder,
      coverMediaId: project.coverMediaId ?? "",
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
      const techStack = form.techStackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        slug: form.slug.trim(),
        title: form.title.trim(),
        tagline: form.tagline.trim(),
        overview: form.overview.trim(),
        role: form.role.trim(),
        category: form.category,
        statusLabel: form.statusLabel.trim(),
        previewVariant: form.previewVariant,
        liveUrl: form.liveUrl.trim() || null,
        repoUrl: form.repoUrl.trim() || null,
        techStack,
        layersTouched: form.layersTouched,
        caseStudyMd: form.caseStudyMd,
        featured: form.featured,
        isPublished: form.isPublished,
        sortOrder: form.sortOrder,
        coverMediaId: form.coverMediaId.trim() || null,
      };

      const isCreate = editingId === "new";
      const response = await fetch(
        isCreate ? "/api/admin/projects" : `/api/admin/projects/${editingId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await response.json()) as {
        project?: AdminProjectItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };

      if (!response.ok || !data.project) {
        notify("error", data.error ?? "Failed to save project.");
        return;
      }

      const saved = data.project;
      setProjects((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((p) => (p.id === saved.id ? saved : p))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectProject(saved);
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Saved project "${saved.title}" (pending publish).`);
    } catch {
      notify("error", "Network error saving project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReorder(project: AdminProjectItem, delta: -1 | 1) {
    const nextOrder = Math.max(0, project.sortOrder + delta);
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: nextOrder }),
      });
      const data = (await response.json()) as {
        project?: AdminProjectItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      };
      if (!response.ok || !data.project) return;

      const updated = data.project;
      setProjects((prev) =>
        prev
          .map((p) => (p.id === updated.id ? updated : p))
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );
      if (editingId === updated.id) {
        setForm((prev) => ({ ...prev, sortOrder: updated.sortOrder }));
      }
      if (data.revision) applyRevisionUpdate(data.revision);
    } catch {
      notify("error", "Unable to update project order.");
    }
  }

  async function handleDelete(project: AdminProjectItem) {
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as {
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };
      if (!response.ok) {
        notify("error", data.error ?? "Failed to remove project.");
        return;
      }

      const remaining = projects.filter((p) => p.id !== project.id);
      setProjects(remaining);
      if (editingId === project.id) {
        selectProject(remaining[0] ?? null);
      }
      if (data.revision) applyRevisionUpdate(data.revision);
      notify("success", `Deleted project "${project.title}".`);
    } catch {
      notify("error", "Network error deleting project.");
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="WORK · PROJECTS"
        title="Projects & Case Studies"
        description="Manage portfolio builds, showcase schematic variants, R2 cover overrides, nullable live/repo links, and Markdown case studies."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => selectProject(null)}
            className="font-mono text-xs"
          >
            <Plus className="size-3.5" />
            <span>New Project</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Project List */}
        <div className="space-y-2.5 lg:col-span-4">
          {projects.map((project) => {
            const active = editingId === project.id;
            return (
              <div
                key={project.id}
                className={cn(
                  "rounded-sm border p-3.5 transition-colors backdrop-blur-md",
                  active
                    ? "border-accent bg-accent-soft"
                    : "border-border-subtle bg-surface/80 hover:border-border-strong"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => selectProject(project)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] text-accent tabular-nums">
                        #{project.sortOrder}
                      </span>
                      <span className="rounded-sm border border-border-subtle bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-text-secondary">
                        {PROJECT_CATEGORY_LABEL[project.category]}
                      </span>
                      {!project.isPublished && (
                        <span className="rounded-sm border border-amber-500/40 bg-amber-500/12 px-1.5 py-0.5 font-mono text-[10px] text-amber-500">
                          Hidden
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 truncate text-sm font-semibold text-text-primary">
                      {project.title}
                    </div>
                    <div className="truncate font-mono text-[11px] text-text-muted">
                      /work/{project.slug}
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => void handleReorder(project, -1)}
                      aria-label={`Move ${project.title} up`}
                      className="rounded-sm p-1 text-text-muted hover:bg-surface-hover hover:text-text-primary"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReorder(project, 1)}
                      aria-label={`Move ${project.title} down`}
                      className="rounded-sm p-1 text-text-muted hover:bg-surface-hover hover:text-text-primary"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(project)}
                      aria-label={`Delete ${project.title}`}
                      className="rounded-sm p-1 text-text-muted hover:bg-surface-hover hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Project Editor */}
        <AdminFrostedCard className="lg:col-span-8">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <h2 className="text-sm font-semibold text-text-primary">
                {editingId === "new"
                  ? "Create New Project"
                  : `Editing: ${form.title || form.slug}`}
              </h2>
              <Button type="submit" size="sm" disabled={saving}>
                <Save className="size-3.5" />
                <span>{saving ? "Saving..." : "Save Project"}</span>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <AdminFieldLabel htmlFor="prj-title" label="Project Title" />
                <Input
                  id="prj-title"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <AdminFieldLabel
                  htmlFor="prj-slug"
                  label="URL Slug"
                  hint="/work/[slug]"
                />
                <Input
                  id="prj-slug"
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      slug: e.target.value.toLowerCase(),
                    }))
                  }
                  className="font-mono"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <AdminFieldLabel htmlFor="prj-role" label="Verified Role" />
                <Input
                  id="prj-role"
                  value={form.role}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, role: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <AdminFieldLabel htmlFor="prj-status" label="Status Badge" />
                <Input
                  id="prj-status"
                  value={form.statusLabel}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, statusLabel: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <AdminFieldLabel htmlFor="prj-cat" label="Category" />
                <select
                  id="prj-cat"
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      category: e.target.value as ProjectCategory,
                    }))
                  }
                  className="h-9 w-full rounded-sm border border-border-strong bg-surface px-2.5 text-sm text-text-primary outline-none focus-visible:border-accent"
                >
                  <option value="FULL_STACK">Full-Stack</option>
                  <option value="INTERACTIVE_3D">Interactive 3D</option>
                  <option value="AGENCY">Agency</option>
                </select>
              </div>

              <div>
                <AdminFieldLabel
                  htmlFor="prj-variant"
                  label="Schematic Variant"
                />
                <select
                  id="prj-variant"
                  value={form.previewVariant}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      previewVariant: e.target.value as PreviewVariant,
                    }))
                  }
                  className="h-9 w-full rounded-sm border border-border-strong bg-surface px-2.5 text-sm text-text-primary outline-none focus-visible:border-accent"
                >
                  <option value="booking">booking</option>
                  <option value="sneaker3d">sneaker3d</option>
                  <option value="agency">agency</option>
                  <option value="marketplace">marketplace</option>
                  <option value="bidding">bidding</option>
                </select>
              </div>

              <div>
                <AdminFieldLabel htmlFor="prj-sort" label="Sort Order" />
                <Input
                  id="prj-sort"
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
              <AdminFieldLabel htmlFor="prj-tagline" label="Card Tagline" />
              <Input
                id="prj-tagline"
                value={form.tagline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tagline: e.target.value }))
                }
                required
              />
            </div>

            <div>
              <AdminFieldLabel htmlFor="prj-overview" label="Summary / Overview" />
              <Textarea
                id="prj-overview"
                rows={2}
                value={form.overview}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, overview: e.target.value }))
                }
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <AdminFieldLabel
                  htmlFor="prj-live"
                  label="Live URL"
                  hint="blank = omit"
                />
                <Input
                  id="prj-live"
                  value={form.liveUrl}
                  placeholder="https://... or blank"
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, liveUrl: e.target.value }))
                  }
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <AdminFieldLabel
                  htmlFor="prj-repo"
                  label="GitHub Repo URL"
                  hint="blank = private"
                />
                <Input
                  id="prj-repo"
                  value={form.repoUrl}
                  placeholder="https://github.com/... or blank"
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, repoUrl: e.target.value }))
                  }
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <AdminFieldLabel
                  htmlFor="prj-media"
                  label="R2 Cover Override"
                />
                <select
                  id="prj-media"
                  value={form.coverMediaId}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      coverMediaId: e.target.value,
                    }))
                  }
                  className="h-9 w-full rounded-sm border border-border-strong bg-surface px-2.5 text-sm text-text-primary outline-none focus-visible:border-accent"
                >
                  <option value="">Use schematic preview</option>
                  {mediaOptions.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.filename}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <AdminFieldLabel
                htmlFor="prj-stack"
                label="Tech Stack"
                hint="Comma-separated"
              />
              <Input
                id="prj-stack"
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
              <AdminFieldLabel label="Architectural Layers Touched" />
              <div className="flex flex-wrap gap-1.5">
                {ARCHITECTURE_LAYERS.map((layer) => {
                  const active = form.layersTouched.includes(layer);
                  return (
                    <button
                      key={layer}
                      type="button"
                      onClick={() => toggleLayer(layer)}
                      aria-pressed={active}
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
                  Published Publicly
                </span>
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, isPublished: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-sm border border-border-subtle bg-subtle px-3 py-2">
                <span className="text-xs font-medium text-text-primary">
                  Featured Showcase
                </span>
                <Switch
                  checked={form.featured}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, featured: checked }))
                  }
                />
              </div>
            </div>

            <Tabs defaultValue="write">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-text-primary">
                  Case Study Markdown (`caseStudyMd`)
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
                  rows={8}
                  value={form.caseStudyMd}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      caseStudyMd: e.target.value,
                    }))
                  }
                  className="font-mono text-xs"
                  required
                />
              </TabsContent>
              <TabsContent value="preview">
                <div className="min-h-48 rounded-sm border border-border-subtle bg-subtle p-4">
                  <MarkdownProse content={form.caseStudyMd} />
                </div>
              </TabsContent>
            </Tabs>
          </form>
        </AdminFrostedCard>
      </div>
    </div>
  );
}
