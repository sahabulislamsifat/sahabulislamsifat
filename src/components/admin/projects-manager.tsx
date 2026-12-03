"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Save,
  Smartphone,
  Star,
  Trash2,
} from "lucide-react";
import {
  ADMIN_SELECT_CLASS,
  AdminFieldLabel,
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { useLocale } from "@/components/providers/locale-provider";
import {
  BilingualInput,
  BilingualTextarea,
} from "@/components/admin/bilingual-field";
import type { MediaOption } from "@/components/admin/site-config-editors";
import { MarkdownProse } from "@/components/shared/markdown-prose";
import { R2ImageUploaderPicker } from "@/components/admin/r2-image-uploader-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminFetch } from "@/lib/admin-fetch";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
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
  titleBn: string | null;
  tagline: string;
  taglineBn: string | null;
  overview: string;
  overviewBn: string | null;
  role: string;
  roleBn: string | null;
  category: ProjectCategory;
  productType: string;
  productTypeBn: string | null;
  statusLabel: string;
  statusLabelBn: string | null;
  previewVariant: PreviewVariant;
  liveUrl: string | null;
  repoUrl: string | null;
  techStack: string[];
  layersTouched: string[];
  caseStudyMd: string;
  caseStudyMdBn: string | null;
  featured: boolean;
  showInMobileShowcase: boolean;
  isPublished: boolean;
  sortOrder: number;
  coverImageUrl: string | null;
  galleryUrls: string[];
  coverMediaId: string | null;
}

const PRODUCT_TYPE_PRESETS = [
  "Web Application",
  "Mobile App",
  "Desktop Software",
  "SaaS Platform",
  "Travel SaaS Platform",
  "Interactive 3D",
  "Agency",
  "AI Tool",
] as const;

function emptyProjectForm(sortOrder: number) {
  return {
    slug: "",
    title: "",
    titleBn: "",
    tagline: "",
    taglineBn: "",
    overview: "",
    overviewBn: "",
    role: "",
    roleBn: "",
    category: "FULL_STACK" as ProjectCategory,
    productType: "Web Application",
    productTypeBn: "",
    statusLabel: "Live",
    statusLabelBn: "",
    previewVariant: "booking" as PreviewVariant,
    liveUrl: "",
    repoUrl: "",
    techStackText: "Next.js, TypeScript, Prisma, PostgreSQL",
    layersTouched: ["Interface", "API", "Data"] as string[],
    caseStudyMd: "## Overview & Context\n",
    caseStudyMdBn: "",
    featured: true,
    showInMobileShowcase: false,
    isPublished: true,
    sortOrder,
    coverImageUrl: "",
    galleryUrls: [] as string[],
    coverMediaId: "",
  };
}

function toProjectForm(project: AdminProjectItem) {
  return {
    slug: project.slug,
    title: project.title,
    titleBn: project.titleBn ?? "",
    tagline: project.tagline,
    taglineBn: project.taglineBn ?? "",
    overview: project.overview,
    overviewBn: project.overviewBn ?? "",
    role: project.role,
    roleBn: project.roleBn ?? "",
    category: project.category,
    productType: project.productType,
    productTypeBn: project.productTypeBn ?? "",
    statusLabel: project.statusLabel,
    statusLabelBn: project.statusLabelBn ?? "",
    previewVariant: project.previewVariant,
    liveUrl: project.liveUrl ?? "",
    repoUrl: project.repoUrl ?? "",
    techStackText: project.techStack.join(", "),
    layersTouched: [...project.layersTouched],
    caseStudyMd: project.caseStudyMd,
    caseStudyMdBn: project.caseStudyMdBn ?? "",
    featured: project.featured,
    showInMobileShowcase: project.showInMobileShowcase,
    isPublished: project.isPublished,
    sortOrder: project.sortOrder,
    coverImageUrl: project.coverImageUrl ?? "",
    galleryUrls: [...project.galleryUrls],
    coverMediaId: project.coverMediaId ?? "",
  };
}

interface ProjectMutationResponse {
  project?: AdminProjectItem;
  revision?: {
    draftRevision: number;
    liveRevision: number;
    hasUnpublished: boolean;
  };
}

export function ProjectsManager({
  initialProjects,
  mediaOptions,
}: {
  initialProjects: AdminProjectItem[];
  mediaOptions: MediaOption[];
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const copy = (text: string) => getAdminCopy(text, locale);
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const [projects, setProjects] = React.useState(initialProjects);
  const [editingId, setEditingId] = React.useState<string | "new">(
    initialProjects[0]?.id ?? "new"
  );
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(() =>
    initialProjects[0] ? toProjectForm(initialProjects[0]) : emptyProjectForm(1)
  );
  const [saving, setSaving] = React.useState(false);

  function selectProject(project: AdminProjectItem | null) {
    if (!project) {
      setEditingId("new");
      setForm(emptyProjectForm(projects.length + 1));
      return;
    }
    setEditingId(project.id);
    setForm(toProjectForm(project));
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
    if (saving) return;
    setSaving(true);
    try {
      const techStack = form.techStackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        slug: form.slug.trim(),
        title: form.title.trim(),
        titleBn: form.titleBn.trim() || null,
        tagline: form.tagline.trim(),
        taglineBn: form.taglineBn.trim() || null,
        overview: form.overview.trim(),
        overviewBn: form.overviewBn.trim() || null,
        role: form.role.trim(),
        roleBn: form.roleBn.trim() || null,
        category: form.category,
        productType: form.productType.trim() || "Web Application",
        productTypeBn: form.productTypeBn.trim() || null,
        statusLabel: form.statusLabel.trim(),
        statusLabelBn: form.statusLabelBn.trim() || null,
        previewVariant: form.previewVariant,
        liveUrl: form.liveUrl.trim() || null,
        repoUrl: form.repoUrl.trim() || null,
        techStack,
        layersTouched: form.layersTouched,
        caseStudyMd: form.caseStudyMd,
        caseStudyMdBn: form.caseStudyMdBn.trim() || null,
        featured: form.featured,
        showInMobileShowcase: form.showInMobileShowcase,
        isPublished: form.isPublished,
        sortOrder: form.sortOrder,
        coverImageUrl: form.coverImageUrl.trim() || null,
        galleryUrls: form.galleryUrls,
        coverMediaId: form.coverMediaId.trim() || null,
      };

      const isCreate = editingId === "new";
      const result = await adminFetch<ProjectMutationResponse>(
        isCreate ? "/api/admin/projects" : `/api/admin/projects/${editingId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          body: payload,
        }
      );

      if (!result.ok || !result.data.project) {
        notify("error", result.ok ? "Failed to save project." : result.error);
        return;
      }

      const saved = result.data.project;
      setProjects((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((p) => (p.id === saved.id ? saved : p))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      selectProject(saved);
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Saved project "${saved.title}" (pending publish).`);
    } catch {
      notify("error", "Unexpected error saving project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReorder(project: AdminProjectItem, delta: -1 | 1) {
    if (busyId) return;
    const nextOrder = Math.max(0, project.sortOrder + delta);
    setBusyId(project.id);
    try {
      const result = await adminFetch<ProjectMutationResponse>(
        `/api/admin/projects/${project.id}`,
        {
          method: "PATCH",
          body: { sortOrder: nextOrder },
        }
      );
      if (!result.ok || !result.data.project) {
        notify("error", result.ok ? "Unable to reorder project." : result.error);
        return;
      }

      const updated = result.data.project;
      setProjects((prev) =>
        prev
          .map((p) => (p.id === updated.id ? updated : p))
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );
      if (editingId === updated.id) {
        setForm((prev) => ({ ...prev, sortOrder: updated.sortOrder }));
      }
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("info", `Updated sort order for "${updated.title}" (#${updated.sortOrder}).`);
      router.refresh();
    } catch {
      notify("error", "Unable to update project order.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFeatured(project: AdminProjectItem) {
    if (busyId) return;
    const nextFeatured = !project.featured;
    setBusyId(project.id);
    try {
      const result = await adminFetch<ProjectMutationResponse>(
        `/api/admin/projects/${project.id}`,
        {
          method: "PATCH",
          body: { featured: nextFeatured },
        }
      );
      if (!result.ok || !result.data.project) {
        notify(
          "error",
          result.ok ? "Unable to toggle Featured status." : result.error
        );
        return;
      }

      const updated = result.data.project;
      setProjects((prev) =>
        prev
          .map((p) => (p.id === updated.id ? updated : p))
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );
      if (editingId === updated.id) {
        setForm((prev) => ({ ...prev, featured: updated.featured }));
      }
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify(
        "success",
        `${updated.title}: ${updated.featured ? "Featured on Home" : "Moved to Archive"} (pending publish).`
      );
      router.refresh();
    } catch {
      notify("error", "Unexpected error updating Featured status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleMobileShowcase(project: AdminProjectItem) {
    if (busyId) return;
    const nextMobile = !project.showInMobileShowcase;
    setBusyId(project.id);
    try {
      const result = await adminFetch<ProjectMutationResponse>(
        `/api/admin/projects/${project.id}`,
        {
          method: "PATCH",
          body: { showInMobileShowcase: nextMobile },
        }
      );
      if (!result.ok || !result.data.project) {
        notify(
          "error",
          result.ok ? "Unable to toggle Mobile Showcase status." : result.error
        );
        return;
      }

      const updated = result.data.project;
      setProjects((prev) =>
        prev
          .map((p) => (p.id === updated.id ? updated : p))
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );
      if (editingId === updated.id) {
        setForm((prev) => ({
          ...prev,
          showInMobileShowcase: updated.showInMobileShowcase,
        }));
      }
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify(
        "success",
        `${updated.title}: ${updated.showInMobileShowcase ? "Added to Mobile Showcase" : "Removed from Mobile Showcase"} (pending publish).`
      );
      router.refresh();
    } catch {
      notify("error", "Unexpected error updating Mobile Showcase status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(project: AdminProjectItem) {
    if (busyId) return;
    setBusyId(project.id);
    try {
      const result = await adminFetch<ProjectMutationResponse>(
        `/api/admin/projects/${project.id}`,
        {
          method: "DELETE",
        }
      );
      if (!result.ok) {
        notify("error", result.error);
        return;
      }

      const remaining = projects.filter((p) => p.id !== project.id);
      setProjects(remaining);
      if (editingId === project.id) {
        selectProject(remaining[0] ?? null);
      }
      if (result.data.revision) applyRevisionUpdate(result.data.revision);
      notify("success", `Deleted project "${project.title}".`);
    } catch {
      notify("error", "Unexpected error deleting project.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="CONTENT · PROJECTS"
        title="Projects & Case Studies"
        description="Manage portfolio builds, showcase schematic variants, R2 covers, nullable live/repo URLs, and side-by-side EN + বাংলা case studies."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => selectProject(null)}
            className="font-mono text-xs"
          >
            <Plus className="size-3.5" />
            <span>{copy("New Project")}</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {projects.map((project) => {
            const active = editingId === project.id;
            const isRowBusy = busyId === project.id;
            return (
              <div
                key={project.id}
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
                    onClick={() => selectProject(project)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] text-primary-text tabular-nums">
                        #{project.sortOrder}
                      </span>
                      <span className="rounded-xs border border-line bg-surface-solid px-2 py-0.5 font-mono text-[10px] text-ink-soft">
                        {copy(PROJECT_CATEGORY_LABEL[project.category])}
                      </span>
                      {!project.isPublished ? (
                        <span className="rounded-xs border border-amber-500/40 bg-amber-500/12 px-2 py-0.5 font-mono text-[10px] text-amber-500">
                          {copy("Hidden")}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1.5 truncate text-sm font-semibold text-foreground">
                      {isBn ? project.titleBn || project.title : project.title}
                    </div>
                    <div className="truncate font-mono text-[11px] text-muted-foreground">
                      /work/{project.slug}
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => void handleReorder(project, -1)}
                      aria-label={copy(`Move ${project.title} up`)}
                      className="rounded-xs p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-40"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => void handleReorder(project, 1)}
                      aria-label={copy(`Move ${project.title} down`)}
                      className="rounded-xs p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-40"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => void handleDelete(project)}
                      aria-label={copy(`Delete ${project.title}`)}
                      className="rounded-xs p-1 text-muted-foreground hover:bg-surface-hover hover:text-destructive disabled:opacity-40"
                    >
                      {isRowBusy ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-line/60 pt-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                    {isBn ? project.productTypeBn || copy(project.productType) : project.productType} · {copy(project.featured ? "Flagship" : "Archive")}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.showInMobileShowcase}
                      aria-label={copy(`Show in Mobile Showcase for ${project.title}`)}
                      disabled={Boolean(busyId)}
                      onClick={() => void handleToggleMobileShowcase(project)}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-1 rounded-xs border px-2 font-mono text-[10px] font-medium transition-colors disabled:opacity-50",
                        project.showInMobileShowcase
                          ? "border-primary-line bg-primary/15 text-primary-text"
                          : "border-line bg-surface-solid text-muted-foreground hover:border-line-strong hover:text-foreground"
                      )}
                    >
                      <Smartphone className="size-3" aria-hidden="true" />
                      <span>{copy("Mobile")}</span>
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.featured}
                      aria-label={copy(`Featured on Home for ${project.title}`)}
                      disabled={Boolean(busyId)}
                      onClick={() => void handleToggleFeatured(project)}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-1 rounded-xs border px-2 font-mono text-[10px] font-medium transition-colors disabled:opacity-50",
                        project.featured
                          ? "border-primary-line bg-primary/15 text-primary-text"
                          : "border-line bg-surface-solid text-muted-foreground hover:border-line-strong hover:text-foreground"
                      )}
                    >
                      <Star
                        className={cn(
                          "size-3",
                          project.featured && "fill-current"
                        )}
                        aria-hidden="true"
                      />
                      <span>{copy("Featured")}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <AdminFrostedCard className="lg:col-span-8">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <h2 className="text-sm font-semibold text-text-primary">
                {editingId === "new"
                  ? copy("Create New Project")
                  : copy(`Editing: ${isBn ? form.titleBn || form.title || form.slug : form.title || form.slug}`)}
              </h2>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                <span>{copy(saving ? "Saving..." : "Save Project")}</span>
              </Button>
            </div>

            <BilingualInput
              id="prj-title"
              label="Project Title"
              required
              valueEn={form.title}
              valueBn={form.titleBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, title: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, titleBn: v }))}
            />

            <BilingualInput
              id="prj-role"
              label="Verified Role"
              required
              valueEn={form.role}
              valueBn={form.roleBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, role: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, roleBn: v }))}
            />

            <BilingualInput
              id="prj-status"
              label="Status Badge"
              required
              valueEn={form.statusLabel}
              valueBn={form.statusLabelBn}
              onChangeEn={(v) =>
                setForm((prev) => ({ ...prev, statusLabel: v }))
              }
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, statusLabelBn: v }))
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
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
                  className={ADMIN_SELECT_CLASS}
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
                  className={ADMIN_SELECT_CLASS}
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

            <div className="space-y-2">
              <BilingualInput
                id="prj-product-type"
                label="Product Type"
                hint="Preset or custom multi-product category"
                required
                enPlaceholder="Web Application, Mobile App, AI Tool..."
                valueEn={form.productType}
                valueBn={form.productTypeBn}
                onChangeEn={(v) =>
                  setForm((prev) => ({ ...prev, productType: v }))
                }
                onChangeBn={(v) =>
                  setForm((prev) => ({ ...prev, productTypeBn: v }))
                }
              />
              <div className="flex flex-wrap gap-1.5">
                {PRODUCT_TYPE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, productType: preset }))
                    }
                    className={cn(
                      "rounded-xs border px-2 py-0.5 font-mono text-[10.5px] transition-colors",
                      form.productType === preset
                        ? "border-primary-line bg-primary-soft text-primary-text"
                        : "border-line bg-(--cms-well) text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <BilingualInput
              id="prj-tagline"
              label="Card Tagline"
              required
              valueEn={form.tagline}
              valueBn={form.taglineBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, tagline: v }))}
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, taglineBn: v }))
              }
            />

            <BilingualTextarea
              id="prj-overview"
              label="Summary / Overview"
              required
              rows={2}
              valueEn={form.overview}
              valueBn={form.overviewBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, overview: v }))}
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, overviewBn: v }))
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            </div>

            <R2ImageUploaderPicker
              id="project-cover-image"
              label="Project cover image"
              value={form.coverImageUrl}
              initialAssets={mediaOptions}
              onChange={(coverImageUrl) =>
                setForm((prev) => ({ ...prev, coverImageUrl: String(coverImageUrl) }))
              }
            />

            <R2ImageUploaderPicker
              id="project-gallery-images"
              label="Interface Screenshot Gallery"
              value={form.galleryUrls}
              mode="multiple"
              initialAssets={mediaOptions}
              onChange={(galleryUrls) =>
                setForm((prev) => ({ ...prev, galleryUrls: Array.isArray(galleryUrls) ? galleryUrls : [] }))
              }
            />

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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex items-center justify-between rounded-sm border border-line bg-(--cms-well) px-3.5 py-2.5">
                <span className="text-xs font-medium text-foreground">
                  {copy("Published Publicly")}
                </span>
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, isPublished: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-sm border border-line bg-(--cms-well) px-3.5 py-2.5">
                <span className="text-xs font-medium text-foreground">
                  {copy("Featured on Home")}
                </span>
                <Switch
                  checked={form.featured}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, featured: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-sm border border-line bg-(--cms-well) px-3.5 py-2.5">
                <span className="text-xs font-medium text-foreground">
                  {copy("Show in Mobile Showcase")}
                </span>
                <Switch
                  checked={form.showInMobileShowcase}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({
                      ...prev,
                      showInMobileShowcase: checked,
                    }))
                  }
                />
              </div>
            </div>

            <Tabs defaultValue="write">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-text-primary">
                  Case Study Markdown (EN + বাংলা)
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
                  id="prj-case-study"
                  label="Case Study Markdown"
                  required
                  rows={8}
                  monoEn
                  valueEn={form.caseStudyMd}
                  valueBn={form.caseStudyMdBn}
                  onChangeEn={(v) =>
                    setForm((prev) => ({ ...prev, caseStudyMd: v }))
                  }
                  onChangeBn={(v) =>
                    setForm((prev) => ({ ...prev, caseStudyMdBn: v }))
                  }
                />
              </TabsContent>
              <TabsContent value="preview-en">
                <div className="cms-nested min-h-48 p-4">
                  <MarkdownProse content={form.caseStudyMd} />
                </div>
              </TabsContent>
              <TabsContent value="preview-bn">
                <div className="cms-nested min-h-48 p-4 font-bengali">
                  <MarkdownProse
                    content={form.caseStudyMdBn || form.caseStudyMd}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </form>
        </AdminFrostedCard>
      </div>
    </div>
  );
}
