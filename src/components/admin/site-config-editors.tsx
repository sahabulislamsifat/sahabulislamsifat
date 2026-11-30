"use client";

import * as React from "react";
import { Save } from "lucide-react";
import {
  AdminFieldLabel,
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { TotpManagerCard } from "@/components/admin/totp-manager-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

export interface MediaOption {
  id: string;
  url: string;
  filename: string;
}

export interface ResumeExperienceOption {
  id: string;
  organization: string;
  role: string;
  periodLabel: string;
  showOnResume: boolean;
}

function useSiteConfigDraftSection<K extends keyof SiteConfigPayload>(
  sectionKey: K,
  initialValue: SiteConfigPayload[K],
  extraOnSaved?: (savedDraft: SiteConfigPayload) => void
) {
  const { applyRevisionUpdate, notify, registerEditorState } =
    useAdminWorkspace();
  const [savedSnapshot, setSavedSnapshot] = React.useState(
    () => JSON.stringify(initialValue)
  );
  const [value, setValue] = React.useState<SiteConfigPayload[K]>(initialValue);
  const [saving, setSaving] = React.useState(false);

  const isDirty = React.useMemo(
    () => JSON.stringify(value) !== savedSnapshot,
    [value, savedSnapshot]
  );

  const saveDraft = React.useCallback(async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/site-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [sectionKey]: value }),
      });

      const data = (await response.json()) as {
        error?: string;
        draftRevision?: number;
        liveRevision?: number;
        hasUnpublished?: boolean;
        publishedAt?: string;
        draftPayload?: SiteConfigPayload;
      };

      if (!response.ok || !data.draftPayload) {
        notify("error", data.error ?? "Failed to save draft changes.");
        return;
      }

      const persistedSection = data.draftPayload[sectionKey];
      setValue(persistedSection);
      setSavedSnapshot(JSON.stringify(persistedSection));
      applyRevisionUpdate(
        {
          draftRevision: data.draftRevision,
          liveRevision: data.liveRevision,
          hasUnpublished: data.hasUnpublished,
          publishedAt: data.publishedAt,
        },
        data.draftPayload.identity
      );
      extraOnSaved?.(data.draftPayload);
      notify(
        "success",
        `Saved draft r${data.draftRevision ?? ""}. Live public routes stay isolated until Publish.`
      );
    } catch {
      notify("error", "Network error while saving draft.");
    } finally {
      setSaving(false);
    }
  }, [applyRevisionUpdate, extraOnSaved, notify, sectionKey, value]);

  React.useEffect(() => {
    registerEditorState({ isDirty, onSave: saveDraft });
    return () => registerEditorState(null);
  }, [isDirty, registerEditorState, saveDraft]);

  return { value, setValue, isDirty, saving, saveDraft };
}

export function SeoEditor({
  initialSeo,
  mediaOptions,
}: {
  initialSeo: SiteConfigPayload["seo"];
  mediaOptions: MediaOption[];
}) {
  const { value, setValue, isDirty, saving, saveDraft } =
    useSiteConfigDraftSection("seo", initialSeo);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void saveDraft();
      }}
    >
      <AdminWorkspaceHeader
        eyebrow="IDENTITY · SITE & SEO"
        title="Search & Metadata Defaults"
        description="Configure canonical site origin, HTML document title template, meta description, and default Open Graph social preview image."
        actions={
          <Button type="submit" size="sm" disabled={!isDirty || saving}>
            <Save className="size-3.5" />
            <span>{saving ? "Saving..." : "Save Draft"}</span>
          </Button>
        }
      />

      <AdminFrostedCard className="space-y-5">
        <div>
          <AdminFieldLabel
            htmlFor="seo-site-url"
            label="Canonical Launch Site URL"
            hint="https://..."
          />
          <Input
            id="seo-site-url"
            value={value.siteUrl}
            onChange={(e) =>
              setValue((prev) => ({ ...prev, siteUrl: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <AdminFieldLabel
            htmlFor="seo-title"
            label="Default Site Title"
            hint={`${value.title.length} / 100`}
          />
          <Input
            id="seo-title"
            maxLength={100}
            value={value.title}
            onChange={(e) =>
              setValue((prev) => ({ ...prev, title: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <AdminFieldLabel
            htmlFor="seo-description"
            label="Meta Description"
            hint={`${value.description.length} / 240`}
          />
          <Textarea
            id="seo-description"
            maxLength={240}
            rows={3}
            value={value.description}
            onChange={(e) =>
              setValue((prev) => ({ ...prev, description: e.target.value }))
            }
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <AdminFieldLabel
              htmlFor="seo-og-url"
              label="Open Graph Image URL (optional)"
            />
            <Input
              id="seo-og-url"
              value={value.ogImageUrl ?? ""}
              placeholder="Leave blank or pick an R2 asset"
              onChange={(e) =>
                setValue((prev) => ({
                  ...prev,
                  ogImageUrl: e.target.value.trim() || null,
                }))
              }
            />
          </div>

          <div>
            <AdminFieldLabel
              htmlFor="seo-og-picker"
              label="Select from R2 Media Library"
            />
            <select
              id="seo-og-picker"
              value={value.ogImageUrl ?? ""}
              onChange={(e) =>
                setValue((prev) => ({
                  ...prev,
                  ogImageUrl: e.target.value || null,
                }))
              }
              className="h-9 w-full rounded-sm border border-border-strong bg-surface px-3 text-sm text-text-primary outline-none focus-visible:border-accent"
            >
              <option value="">None (use generated metadata image)</option>
              {mediaOptions.map((asset) => (
                <option key={asset.id} value={asset.url}>
                  {asset.filename}
                </option>
              ))}
            </select>
          </div>
        </div>
      </AdminFrostedCard>
    </form>
  );
}

export function IdentityEditor({
  initialIdentity,
  mediaOptions,
  totpEnabled,
  totpKeyConfigured,
}: {
  initialIdentity: SiteConfigPayload["identity"];
  mediaOptions: MediaOption[];
  totpEnabled: boolean;
  totpKeyConfigured: boolean;
}) {
  const { value, setValue, isDirty, saving, saveDraft } =
    useSiteConfigDraftSection("identity", initialIdentity);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void saveDraft();
        }}
      >
        <AdminWorkspaceHeader
          eyebrow="IDENTITY · OWNER PROFILE"
          title="Personal Identity & Security"
          description="Control display name, handle, circular SI monogram fallback or uploaded R2 portrait, positioning statement, and TOTP 2FA security."
          actions={
            <Button type="submit" size="sm" disabled={!isDirty || saving}>
              <Save className="size-3.5" />
              <span>{saving ? "Saving..." : "Save Draft"}</span>
            </Button>
          }
        />

        <AdminFrostedCard className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <AdminFieldLabel htmlFor="id-name" label="Full Name" />
              <Input
                id="id-name"
                value={value.fullName}
                onChange={(e) =>
                  setValue((prev) => ({ ...prev, fullName: e.target.value }))
                }
                required
              />
            </div>

            <div>
              <AdminFieldLabel htmlFor="id-monogram" label="Monogram" hint="max 4" />
              <Input
                id="id-monogram"
                maxLength={4}
                value={value.monogram}
                onChange={(e) =>
                  setValue((prev) => ({ ...prev, monogram: e.target.value }))
                }
                className="font-mono uppercase"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <AdminFieldLabel htmlFor="id-handle" label="Handle" />
              <Input
                id="id-handle"
                value={value.handle}
                onChange={(e) =>
                  setValue((prev) => ({ ...prev, handle: e.target.value }))
                }
                className="font-mono"
                required
              />
            </div>

            <div>
              <AdminFieldLabel htmlFor="id-title" label="Positioning Title" />
              <Input
                id="id-title"
                value={value.title}
                onChange={(e) =>
                  setValue((prev) => ({ ...prev, title: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <AdminFieldLabel htmlFor="id-location" label="City / Country" />
              <Input
                id="id-location"
                value={value.location}
                onChange={(e) =>
                  setValue((prev) => ({ ...prev, location: e.target.value }))
                }
                required
              />
            </div>

            <div>
              <AdminFieldLabel htmlFor="id-tz" label="Timezone Label" />
              <Input
                id="id-tz"
                value={value.timezone}
                onChange={(e) =>
                  setValue((prev) => ({ ...prev, timezone: e.target.value }))
                }
                className="font-mono"
                required
              />
            </div>

            <div>
              <AdminFieldLabel htmlFor="id-status" label="Status Pill Label" />
              <Input
                id="id-status"
                value={value.statusLabel}
                onChange={(e) =>
                  setValue((prev) => ({ ...prev, statusLabel: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div>
            <AdminFieldLabel
              htmlFor="id-philosophy"
              label="Operating Philosophy"
              hint="Shown on /story and /now"
            />
            <Textarea
              id="id-philosophy"
              rows={2}
              value={value.philosophy}
              onChange={(e) =>
                setValue((prev) => ({ ...prev, philosophy: e.target.value }))
              }
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <AdminFieldLabel
                htmlFor="id-avatar-picker"
                label="Avatar Asset (or Monogram SI fallback)"
              />
              <select
                id="id-avatar-picker"
                value={value.avatarUrl ?? ""}
                onChange={(e) =>
                  setValue((prev) => ({
                    ...prev,
                    avatarUrl: e.target.value || null,
                  }))
                }
                className="h-9 w-full rounded-sm border border-border-strong bg-surface px-3 text-sm text-text-primary outline-none focus-visible:border-accent"
              >
                <option value="">
                  Use Typographic Monogram ({value.monogram})
                </option>
                {mediaOptions.map((asset) => (
                  <option key={asset.id} value={asset.url}>
                    {asset.filename}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <AdminFieldLabel htmlFor="id-avatar-url" label="Custom Avatar URL" />
              <Input
                id="id-avatar-url"
                value={value.avatarUrl ?? ""}
                placeholder="Empty = crisp rounded-full SI monogram"
                onChange={(e) =>
                  setValue((prev) => ({
                    ...prev,
                    avatarUrl: e.target.value.trim() || null,
                  }))
                }
              />
            </div>
          </div>
        </AdminFrostedCard>
      </form>

      <TotpManagerCard
        initialEnabled={totpEnabled}
        keyConfigured={totpKeyConfigured}
      />
    </div>
  );
}

export function HeroEditor({
  initialHero,
  initialLayers,
}: {
  initialHero: SiteConfigPayload["hero"];
  initialLayers: SiteConfigPayload["stackLayers"];
}) {
  const { applyRevisionUpdate, notify, registerEditorState } =
    useAdminWorkspace();
  const [hero, setHero] = React.useState(initialHero);
  const [layers, setLayers] = React.useState(initialLayers);
  const [activeLayerIdx, setActiveLayerIdx] = React.useState(0);
  const [savedSnapshot, setSavedSnapshot] = React.useState(() =>
    JSON.stringify({ hero: initialHero, stackLayers: initialLayers })
  );
  const [saving, setSaving] = React.useState(false);

  const isDirty = React.useMemo(
    () =>
      JSON.stringify({ hero, stackLayers: layers }) !== savedSnapshot,
    [hero, layers, savedSnapshot]
  );

  const handleSave = React.useCallback(async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/site-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hero, stackLayers: layers }),
      });
      const data = (await response.json()) as {
        error?: string;
        draftRevision?: number;
        liveRevision?: number;
        hasUnpublished?: boolean;
        publishedAt?: string;
        draftPayload?: SiteConfigPayload;
      };
      if (!response.ok || !data.draftPayload) {
        notify("error", data.error ?? "Failed to save Home Hero draft.");
        return;
      }

      setHero(data.draftPayload.hero);
      setLayers(data.draftPayload.stackLayers);
      setSavedSnapshot(
        JSON.stringify({
          hero: data.draftPayload.hero,
          stackLayers: data.draftPayload.stackLayers,
        })
      );
      applyRevisionUpdate({
        draftRevision: data.draftRevision,
        liveRevision: data.liveRevision,
        hasUnpublished: data.hasUnpublished,
        publishedAt: data.publishedAt,
      });
      notify(
        "success",
        `Saved Hero & 6 Stack Layers to Draft r${data.draftRevision ?? ""}.`
      );
    } catch {
      notify("error", "Network error saving Home Hero draft.");
    } finally {
      setSaving(false);
    }
  }, [applyRevisionUpdate, hero, layers, notify]);

  React.useEffect(() => {
    registerEditorState({ isDirty, onSave: handleSave });
    return () => registerEditorState(null);
  }, [handleSave, isDirty, registerEditorState]);

  const currentLayer = layers[activeLayerIdx] ?? layers[0];

  function updateCurrentLayer(
    updater: (layer: SiteConfigPayload["stackLayers"][number]) => SiteConfigPayload["stackLayers"][number]
  ) {
    setLayers((prev) =>
      prev.map((item, idx) => (idx === activeLayerIdx ? updater(item) : item))
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSave();
      }}
      className="space-y-6"
    >
      <AdminWorkspaceHeader
        eyebrow="IDENTITY · HOME HERO"
        title="Hero Copy & 6-Layer Isometric Stack"
        description="Edit headline framing (wrap the accent phrase in [square brackets]) and inspect/edit all 6 architectural stack plates."
        actions={
          <Button type="submit" size="sm" disabled={!isDirty || saving}>
            <Save className="size-3.5" />
            <span>{saving ? "Saving..." : "Save Draft"}</span>
          </Button>
        }
      />

      <AdminFrostedCard className="space-y-4">
        <div>
          <AdminFieldLabel
            htmlFor="hero-headline"
            label="Headline"
            hint="Use [brackets] for accent color highlight"
          />
          <Input
            id="hero-headline"
            value={hero.headline}
            onChange={(e) =>
              setHero((prev) => ({ ...prev, headline: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <AdminFieldLabel htmlFor="hero-sub" label="Subheadline" />
          <Textarea
            id="hero-sub"
            rows={2}
            value={hero.subheadline}
            onChange={(e) =>
              setHero((prev) => ({ ...prev, subheadline: e.target.value }))
            }
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <AdminFieldLabel htmlFor="hero-cta-1" label="Primary CTA Label" />
            <Input
              id="hero-cta-1"
              value={hero.primaryCtaLabel}
              onChange={(e) =>
                setHero((prev) => ({ ...prev, primaryCtaLabel: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <AdminFieldLabel htmlFor="hero-cta-2" label="Secondary CTA Label" />
            <Input
              id="hero-cta-2"
              value={hero.secondaryCtaLabel}
              onChange={(e) =>
                setHero((prev) => ({
                  ...prev,
                  secondaryCtaLabel: e.target.value,
                }))
              }
              required
            />
          </div>
        </div>
      </AdminFrostedCard>

      {/* 6 Stack Layers Interactive Editor */}
      <AdminFrostedCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <h2 className="text-sm font-semibold text-text-primary">
            Architectural Stack Plates (01 – 06)
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {layers.map((layer, idx) => (
              <button
                key={layer.index}
                type="button"
                onClick={() => setActiveLayerIdx(idx)}
                className={cn(
                  "rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors",
                  idx === activeLayerIdx
                    ? "border-accent bg-accent-soft text-text-primary"
                    : "border-border-subtle bg-subtle text-text-secondary hover:text-text-primary"
                )}
              >
                {layer.index} {layer.title}
              </button>
            ))}
          </div>
        </div>

        {currentLayer && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <AdminFieldLabel htmlFor="layer-title" label="Layer Title" />
                <Input
                  id="layer-title"
                  value={currentLayer.title}
                  onChange={(e) =>
                    updateCurrentLayer((l) => ({ ...l, title: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <AdminFieldLabel htmlFor="layer-role" label="Responsibility" />
                <Input
                  id="layer-role"
                  value={currentLayer.role}
                  onChange={(e) =>
                    updateCurrentLayer((l) => ({ ...l, role: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <div>
              <AdminFieldLabel
                htmlFor="layer-stack"
                label="Stack Tags"
                hint="Comma-separated"
              />
              <Input
                id="layer-stack"
                value={currentLayer.stack.join(", ")}
                onChange={(e) => {
                  const items = e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  updateCurrentLayer((l) => ({
                    ...l,
                    stack: items.length > 0 ? items : [e.target.value],
                  }));
                }}
                required
              />
            </div>

            <div>
              <AdminFieldLabel
                htmlFor="layer-trace"
                label="Request Trace Preview Rows (one line per trace row)"
              />
              <Textarea
                id="layer-trace"
                rows={3}
                className="font-mono text-xs"
                value={currentLayer.trace.join("\n")}
                onChange={(e) => {
                  const rows = e.target.value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  updateCurrentLayer((l) => ({
                    ...l,
                    trace: rows.length > 0 ? rows : [e.target.value],
                  }));
                }}
                required
              />
            </div>
          </div>
        )}
      </AdminFrostedCard>
    </form>
  );
}

export function ContactEditor({
  initialContact,
}: {
  initialContact: SiteConfigPayload["contact"];
}) {
  const { value, setValue, isDirty, saving, saveDraft } =
    useSiteConfigDraftSection("contact", initialContact);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void saveDraft();
      }}
    >
      <AdminWorkspaceHeader
        eyebrow="IDENTITY · CONTACT"
        title="Public Contact Channel"
        description="Public email and availability note used across the Home contact card, floating search, terminal, /resume, and /links. Phone numbers and street addresses are permanently excluded."
        actions={
          <Button type="submit" size="sm" disabled={!isDirty || saving}>
            <Save className="size-3.5" />
            <span>{saving ? "Saving..." : "Save Draft"}</span>
          </Button>
        }
      />

      <AdminFrostedCard className="space-y-5">
        <div>
          <AdminFieldLabel htmlFor="contact-email" label="Public Email" />
          <Input
            id="contact-email"
            type="email"
            value={value.email}
            onChange={(e) =>
              setValue((prev) => ({ ...prev, email: e.target.value }))
            }
            className="font-mono"
            required
          />
        </div>

        <div>
          <AdminFieldLabel
            htmlFor="contact-note"
            label="Availability Note"
            hint={`${value.availabilityNote.length} / 200`}
          />
          <Textarea
            id="contact-note"
            maxLength={200}
            rows={3}
            value={value.availabilityNote}
            onChange={(e) =>
              setValue((prev) => ({
                ...prev,
                availabilityNote: e.target.value,
              }))
            }
            required
          />
        </div>
      </AdminFrostedCard>
    </form>
  );
}

export function ResumeEditor({
  initialResumeMeta,
  initialExperiences,
}: {
  initialResumeMeta: SiteConfigPayload["resumeMeta"];
  initialExperiences: ResumeExperienceOption[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const { value, setValue, isDirty, saving, saveDraft } =
    useSiteConfigDraftSection("resumeMeta", initialResumeMeta);
  const [experiences, setExperiences] = React.useState(initialExperiences);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  async function handleToggleExperience(id: string, nextValue: boolean) {
    setTogglingId(id);
    try {
      const response = await fetch(`/api/admin/experience/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showOnResume: nextValue }),
      });

      const data = (await response.json()) as {
        error?: string;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      };

      if (!response.ok) {
        notify("error", data.error ?? "Failed to toggle résumé visibility.");
        return;
      }

      setExperiences((prev) =>
        prev.map((exp) =>
          exp.id === id ? { ...exp, showOnResume: nextValue } : exp
        )
      );
      if (data.revision) {
        applyRevisionUpdate(data.revision);
      }
      notify("success", "Updated experience visibility for /resume.");
    } catch {
      notify("error", "Network error updating résumé visibility.");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void saveDraft();
        }}
      >
        <AdminWorkspaceHeader
          eyebrow="IDENTITY · RÉSUMÉ"
          title="Printable A4 Résumé Settings"
          description="Edit the executive headline and summary printed at /resume and curate which verified roles appear on the PDF export."
          actions={
            <Button type="submit" size="sm" disabled={!isDirty || saving}>
              <Save className="size-3.5" />
              <span>{saving ? "Saving..." : "Save Draft"}</span>
            </Button>
          }
        />

        <AdminFrostedCard className="space-y-5">
          <div>
            <AdminFieldLabel htmlFor="res-headline" label="Résumé Headline" />
            <Input
              id="res-headline"
              value={value.headline}
              onChange={(e) =>
                setValue((prev) => ({ ...prev, headline: e.target.value }))
              }
              required
            />
          </div>

          <div>
            <AdminFieldLabel
              htmlFor="res-summary"
              label="Executive Summary"
              hint={`${value.summary.length} / 600`}
            />
            <Textarea
              id="res-summary"
              maxLength={600}
              rows={4}
              value={value.summary}
              onChange={(e) =>
                setValue((prev) => ({ ...prev, summary: e.target.value }))
              }
              required
            />
          </div>
        </AdminFrostedCard>
      </form>

      <AdminFrostedCard className="space-y-3">
        <div className="border-b border-border-subtle pb-3">
          <h2 className="text-sm font-semibold text-text-primary">
            Experience Entries Included on /resume
          </h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Toggle individual roles on or off without altering your Career Path timeline.
          </p>
        </div>

        <div className="divide-y divide-border-subtle">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div>
                <div className="text-sm font-medium text-text-primary">
                  {exp.role} · {exp.organization}
                </div>
                <div className="font-mono text-xs text-text-muted">
                  {exp.periodLabel}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-text-secondary">
                  {exp.showOnResume ? "Visible" : "Hidden"}
                </span>
                <Switch
                  checked={exp.showOnResume}
                  disabled={togglingId === exp.id}
                  onCheckedChange={(checked) =>
                    void handleToggleExperience(exp.id, checked)
                  }
                  aria-label={`Show ${exp.organization} on résumé`}
                />
              </div>
            </div>
          ))}
        </div>
      </AdminFrostedCard>
    </div>
  );
}
