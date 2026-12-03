"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Terminal,
  Trash2,
} from "lucide-react";
import {
  ADMIN_SELECT_CLASS,
  AdminCopyText,
  AdminFieldLabel,
  AdminFrostedCard,
  AdminNestedWell,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { useLocale } from "@/components/providers/locale-provider";
import {
  BilingualInput,
  BilingualTextarea,
} from "@/components/admin/bilingual-field";
import { BiographyEditorCard } from "@/components/admin/biography-editor";
import { TotpManagerCard } from "@/components/admin/totp-manager-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { adminFetch } from "@/lib/admin-fetch";
import { cn } from "@/lib/utils";
import type { SiteConfigPayload } from "@/lib/validations";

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

type SiteSectionKey = keyof SiteConfigPayload;

interface SiteConfigApiResponse {
  error?: string;
  draftRevision?: number;
  liveRevision?: number;
  hasUnpublished?: boolean;
  publishedAt?: string;
  draftPayload?: SiteConfigPayload;
}

function pickSectionSlice<K extends SiteSectionKey>(
  payload: SiteConfigPayload,
  keys: readonly K[]
): Pick<SiteConfigPayload, K> {
  const result = {} as Pick<SiteConfigPayload, K>;
  for (const key of keys) {
    result[key] = payload[key];
  }
  return result;
}

function useSiteConfigSectionsDraft<K extends SiteSectionKey>(
  keys: readonly K[],
  initialValue: Pick<SiteConfigPayload, K>,
  successLabel: string
) {
  const { applyRevisionUpdate, notify, registerEditorState } =
    useAdminWorkspace();
  const [savedSnapshot, setSavedSnapshot] = React.useState(() =>
    JSON.stringify(initialValue)
  );
  const [state, setState] = React.useState<Pick<SiteConfigPayload, K>>(
    initialValue
  );
  const [saving, setSaving] = React.useState(false);
  const [reverting, setReverting] = React.useState(false);

  const isDirty = React.useMemo(
    () => JSON.stringify(state) !== savedSnapshot,
    [savedSnapshot, state]
  );

  const keysKey = keys.join("|");
  const stableKeys = React.useMemo(
    () => keysKey.split("|") as K[],
    [keysKey]
  );

  const saveDraft = React.useCallback(async () => {
    setSaving(true);
    try {
      const result = await adminFetch<SiteConfigApiResponse>(
        "/api/admin/site-config",
        {
          method: "PATCH",
          body: state,
        }
      );

      if (!result.ok || !result.data.draftPayload) {
        notify(
          "error",
          result.ok ? `Failed to save ${successLabel}.` : result.error
        );
        return;
      }

      const data = result.data;
      const persistedSlice = pickSectionSlice(data.draftPayload!, stableKeys);
      setState(persistedSlice);
      setSavedSnapshot(JSON.stringify(persistedSlice));
      applyRevisionUpdate(
        {
          draftRevision: data.draftRevision,
          liveRevision: data.liveRevision,
          hasUnpublished: data.hasUnpublished,
          publishedAt: data.publishedAt,
        },
        data.draftPayload!.identity
      );
      notify(
        "success",
        data.hasUnpublished
          ? `Saved ${successLabel} to Draft r${data.draftRevision ?? ""}.`
          : `${successLabel} matches live snapshot — workspace auto-synced.`
      );
    } catch {
      notify("error", `Unexpected error while saving ${successLabel}.`);
    } finally {
      setSaving(false);
    }
  }, [applyRevisionUpdate, notify, stableKeys, state, successLabel]);

  const revertToLive = React.useCallback(async (): Promise<boolean> => {
    setReverting(true);
    try {
      let latestPayload: SiteConfigPayload | undefined;
      let latestMeta: SiteConfigApiResponse = {};

      for (const section of stableKeys) {
        const result = await adminFetch<SiteConfigApiResponse>(
          "/api/admin/site-config/discard",
          {
            method: "POST",
            body: { section },
          }
        );
        if (!result.ok || !result.data.draftPayload) {
          notify(
            "error",
            result.ok ? `Failed to revert ${successLabel}.` : result.error
          );
          return false;
        }
        latestPayload = result.data.draftPayload;
        latestMeta = result.data;
      }

      if (latestPayload) {
        const revertedSlice = pickSectionSlice(latestPayload, stableKeys);
        setState(revertedSlice);
        setSavedSnapshot(JSON.stringify(revertedSlice));
        applyRevisionUpdate(
          {
            draftRevision: latestMeta.draftRevision,
            liveRevision: latestMeta.liveRevision,
            hasUnpublished: latestMeta.hasUnpublished,
            publishedAt: latestMeta.publishedAt,
          },
          latestPayload.identity
        );
        notify("success", `Reverted ${successLabel} back to Live r${latestMeta.liveRevision ?? ""}.`);
      }
      return true;
    } catch {
      notify("error", `Network error while reverting ${successLabel}.`);
      return false;
    } finally {
      setReverting(false);
    }
  }, [applyRevisionUpdate, notify, stableKeys, successLabel]);

  React.useEffect(() => {
    registerEditorState({ isDirty, isSaving: saving, onSave: saveDraft });
    return () => registerEditorState(null);
  }, [isDirty, registerEditorState, saveDraft, saving]);

  return {
    state,
    setState,
    isDirty,
    saving,
    reverting,
    saveDraft,
    revertToLive,
  };
}

function EditorDraftActions({
  isDirty,
  saving,
  reverting,
  onRevertToLive,
}: {
  isDirty: boolean;
  saving: boolean;
  reverting: boolean;
  onRevertToLive: () => Promise<boolean>;
}) {
  const [confirming, setConfirming] = React.useState(false);

  async function handleConfirmRevert() {
    const ok = await onRevertToLive();
    if (ok) {
      setConfirming(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {confirming ? (
        <div className="flex items-center gap-1.5 rounded-sm border border-destructive/40 bg-destructive/10 px-2.5 py-1">
          <span className="text-[11px] font-medium text-destructive">
            Revert section to Live?
          </span>
          <Button
            type="button"
            size="xs"
            variant="destructive"
            disabled={reverting}
            onClick={() => void handleConfirmRevert()}
          >
            {reverting ? (
              <>
                <Loader2 className="size-3 animate-spin" />
                <span>Reverting...</span>
              </>
            ) : (
              "Confirm"
            )}
          </Button>
          <Button
            type="button"
            size="xs"
            variant="ghost"
            disabled={reverting}
            onClick={() => setConfirming(false)}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={saving || reverting}
          onClick={() => setConfirming(true)}
        >
          <RotateCcw className="size-3.5" />
          <span>Revert to Live</span>
        </Button>
      )}

      <Button type="submit" size="sm" disabled={!isDirty || saving}>
        {saving ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Save className="size-3.5" />
        )}
        <span>{saving ? "Saving..." : "Save Draft"}</span>
      </Button>
    </div>
  );
}

export function SeoEditor({
  initialSeo,
  initialIdentity,
  mediaOptions,
}: {
  initialSeo: SiteConfigPayload["seo"];
  initialIdentity: SiteConfigPayload["identity"];
  mediaOptions: MediaOption[];
}) {
  const { state, setState, isDirty, saving, reverting, saveDraft, revertToLive } =
    useSiteConfigSectionsDraft(
      ["seo", "identity"],
      { seo: initialSeo, identity: initialIdentity },
      "Site & SEO"
    );
  const value = state.seo;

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
          <EditorDraftActions
            isDirty={isDirty}
            saving={saving}
            reverting={reverting}
            onRevertToLive={revertToLive}
          />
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
              setState((prev) => ({
                ...prev,
                seo: { ...prev.seo, siteUrl: e.target.value },
              }))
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
              setState((prev) => ({
                ...prev,
                seo: { ...prev.seo, title: e.target.value },
              }))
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
              setState((prev) => ({
                ...prev,
                seo: { ...prev.seo, description: e.target.value },
              }))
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
                setState((prev) => ({
                  ...prev,
                  seo: { ...prev.seo, ogImageUrl: e.target.value.trim() || null },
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
                setState((prev) => ({
                  ...prev,
                  seo: { ...prev.seo, ogImageUrl: e.target.value || null },
                }))
              }
              className={ADMIN_SELECT_CLASS}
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
        <div>
          <AdminFieldLabel
            htmlFor="seo-og-banner-slot"
            label="Default Open Graph Banner Slot"
            hint="Falls back to the generated /opengraph-image when empty"
          />
          <select
            id="seo-og-banner-slot"
            value={state.identity.mediaSlots.ogBannerUrl ?? ""}
            onChange={(e) =>
              setState((prev) => ({
                ...prev,
                identity: {
                  ...prev.identity,
                  mediaSlots: {
                    ...prev.identity.mediaSlots,
                    ogBannerUrl: e.target.value || null,
                  },
                },
              }))
            }
            className={ADMIN_SELECT_CLASS}
          >
            <option value="">Use generated Open Graph image</option>
            {mediaOptions.map((asset) => (
              <option key={asset.id} value={asset.url}>{asset.filename}</option>
            ))}
          </select>
        </div>
      </AdminFrostedCard>
    </form>
  );
}

export function IdentityEditor({
  initialIdentity,
  initialBilingualOverrides,
  mediaOptions,
  totpEnabled,
  totpKeyConfigured,
}: {
  initialIdentity: SiteConfigPayload["identity"];
  initialBilingualOverrides: SiteConfigPayload["bilingualOverrides"];
  mediaOptions: MediaOption[];
  totpEnabled: boolean;
  totpKeyConfigured: boolean;
}) {
  const { state, setState, isDirty, saving, reverting, saveDraft, revertToLive } =
    useSiteConfigSectionsDraft(
      ["identity", "bilingualOverrides"],
      {
        identity: initialIdentity,
        bilingualOverrides: initialBilingualOverrides,
      },
      "Identity & Bilingual Profile"
    );

  const value = state.identity;
  const bn = state.bilingualOverrides;

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void saveDraft();
        }}
        className="space-y-6"
      >
        <AdminWorkspaceHeader
          eyebrow="IDENTITY · OWNER PROFILE"
          title="Personal Identity, Terminal Handle & Security"
          description="Control display name, interactive zsh terminal handle (~/sifat — zsh), rounded-xs SI monogram fallback or uploaded R2 portrait, positioning statement, Bangla overrides, and TOTP 2FA security."
          actions={
            <EditorDraftActions
              isDirty={isDirty}
              saving={saving}
              reverting={reverting}
              onRevertToLive={revertToLive}
            />
          }
        />

        <AdminFrostedCard className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <AdminFieldLabel htmlFor="id-name" label="Full Name" />
              <Input
                id="id-name"
                value={value.fullName}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, fullName: e.target.value },
                  }))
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
                  setState((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, monogram: e.target.value },
                  }))
                }
                className="font-mono uppercase"
                required
              />
            </div>

            <div>
              <AdminFieldLabel
                htmlFor="id-terminal-handle"
                label="Terminal Handle"
                hint="a-z, 0-9, -"
              />
              <Input
                id="id-terminal-handle"
                maxLength={32}
                value={value.terminalHandle}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    identity: {
                      ...prev.identity,
                      terminalHandle: e.target.value.replace(/[^a-z0-9-]/gi, ""),
                    },
                  }))
                }
                className="font-mono lowercase"
                required
              />
              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-xs border border-line bg-(--cms-well) px-2 py-0.5 font-mono text-[10.5px] text-primary-text">
                <Terminal className="size-3" />
                <span>~/{value.terminalHandle || "sifat"} — zsh</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <AdminFieldLabel htmlFor="id-handle" label="Social Handle" />
              <Input
                id="id-handle"
                value={value.handle}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, handle: e.target.value },
                  }))
                }
                className="font-mono"
                required
              />
            </div>

            <BilingualInput
              id="id-title"
              label="Positioning Title (AI-First / Full-Stack)"
              required
              bnPlaceholder="এআই-ফার্স্ট ফুল-স্ট্যাক ওয়েব, অ্যাপ ও সফটওয়্যার ডেভেলপার"
              valueEn={value.title}
              valueBn={bn.identityTitleBn ?? ""}
              onChangeEn={(v) =>
                setState((prev) => ({
                  ...prev,
                  identity: { ...prev.identity, title: v },
                }))
              }
              onChangeBn={(v) =>
                setState((prev) => ({
                  ...prev,
                  bilingualOverrides: {
                    ...prev.bilingualOverrides,
                    identityTitleBn: v.trim() || null,
                  },
                }))
              }
            />
          </div>

          <div className="space-y-3 border-t border-line pt-4">
            <h2 className="text-sm font-semibold text-foreground">Surface Portraits</h2>
            <p className="text-xs text-muted-foreground">Each surface can use its own image and falls back to the primary portrait.</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {([
                ["navbarAvatarUrl", "Navbar Avatar"],
                ["storyPortraitUrl", "Story Hero Portrait"],
                ["resumePortraitUrl", "Résumé Headshot"],
                ["linksPortraitUrl", "Links Calling Card"],
              ] as const).map(([slot, label]) => (
                <div key={slot}>
                  <AdminFieldLabel htmlFor={`identity-slot-${slot}`} label={label} />
                  <select
                    id={`identity-slot-${slot}`}
                    value={value.mediaSlots[slot] ?? ""}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        identity: {
                          ...prev.identity,
                          mediaSlots: {
                            ...prev.identity.mediaSlots,
                            [slot]: e.target.value || null,
                          },
                        },
                      }))
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="">Use primary portrait</option>
                    {mediaOptions.map((asset) => (
                      <option key={asset.id} value={asset.url}>{asset.filename}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <AdminFieldLabel htmlFor="id-location" label="City / Country" />
              <Input
                id="id-location"
                value={value.location}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, location: e.target.value },
                  }))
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
                  setState((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, timezone: e.target.value },
                  }))
                }
                className="font-mono"
                required
              />
            </div>
          </div>

          <BilingualInput
            id="id-status"
            label="Status Pill Label"
            required
            bnPlaceholder="এআই-ফার্স্ট ওয়েব ও সফটওয়্যার সিস্টেম নির্মাণে সক্রিয়"
            valueEn={value.statusLabel}
            valueBn={bn.identityStatusBn ?? ""}
            onChangeEn={(v) =>
              setState((prev) => ({
                ...prev,
                identity: { ...prev.identity, statusLabel: v },
              }))
            }
            onChangeBn={(v) =>
              setState((prev) => ({
                ...prev,
                bilingualOverrides: {
                  ...prev.bilingualOverrides,
                  identityStatusBn: v.trim() || null,
                },
              }))
            }
          />

          <BilingualTextarea
            id="id-philosophy"
            label="Operating Philosophy"
            hint="Shown on /story and /now"
            required
            rows={2}
            valueEn={value.philosophy}
            valueBn={bn.identityPhilosophyBn ?? ""}
            onChangeEn={(v) =>
              setState((prev) => ({
                ...prev,
                identity: { ...prev.identity, philosophy: v },
              }))
            }
            onChangeBn={(v) =>
              setState((prev) => ({
                ...prev,
                bilingualOverrides: {
                  ...prev.bilingualOverrides,
                  identityPhilosophyBn: v.trim() || null,
                },
              }))
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <AdminFieldLabel
                htmlFor="id-avatar-picker"
                label="Avatar Asset (or rounded-xs SI fallback)"
              />
              <select
                id="id-avatar-picker"
                value={value.avatarUrl ?? ""}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    identity: {
                      ...prev.identity,
                      avatarUrl: e.target.value || null,
                    },
                  }))
                }
                className={ADMIN_SELECT_CLASS}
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
                placeholder="Empty = crisp rounded-xs SI monogram"
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    identity: {
                      ...prev.identity,
                      avatarUrl: e.target.value.trim() || null,
                    },
                  }))
                }
              />
            </div>
          </div>

          <div>
            <AdminFieldLabel
              htmlFor="bn-footer"
              label="Footer Custom Note (বাংলা, optional)"
            />
            <Input
              id="bn-footer"
              value={bn.footerNoteBn ?? ""}
              placeholder="ঢাকা ও বিশ্বজুড়ে নির্ভরযোগ্য এআই-ফার্স্ট ওয়েব ও সফটওয়্যার নির্মাণ।"
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  bilingualOverrides: {
                    ...prev.bilingualOverrides,
                    footerNoteBn: e.target.value.trim() || null,
                  },
                }))
              }
              className="font-bengali"
            />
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

const VENTURE_EMBLEMS = [
  "travel",
  "agency",
  "independent",
  "product",
  "software",
] as const;

export function HeroEditor({
  initialHero,
  initialLayers,
  initialQuoteBand,
  initialVentures,
  initialBilingualOverrides,
}: {
  initialHero: SiteConfigPayload["hero"];
  initialLayers: SiteConfigPayload["stackLayers"];
  initialQuoteBand: SiteConfigPayload["quoteBand"];
  initialVentures: SiteConfigPayload["ventures"];
  initialBilingualOverrides: SiteConfigPayload["bilingualOverrides"];
}) {
  const { state, setState, isDirty, saving, reverting, saveDraft, revertToLive } =
    useSiteConfigSectionsDraft(
      ["hero", "stackLayers", "quoteBand", "ventures", "bilingualOverrides"],
      {
        hero: initialHero,
        stackLayers: initialLayers,
        quoteBand: initialQuoteBand,
        ventures: initialVentures,
        bilingualOverrides: initialBilingualOverrides,
      },
      "Home Hero, Metrics, Stack & Ventures"
    );

  const [activeLayerIdx, setActiveLayerIdx] = React.useState(0);
  const { hero, stackLayers: layers, quoteBand, ventures, bilingualOverrides: bn } = state;
  const currentLayer = layers[activeLayerIdx] ?? layers[0];

  function updateCurrentLayer(
    updater: (
      layer: SiteConfigPayload["stackLayers"][number]
    ) => SiteConfigPayload["stackLayers"][number]
  ) {
    setState((prev) => ({
      ...prev,
      stackLayers: prev.stackLayers.map((item, idx) =>
        idx === activeLayerIdx ? updater(item) : item
      ),
    }));
  }

  function moveMetric(idx: number, delta: -1 | 1) {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= hero.metrics.length) return;
    setState((prev) => {
      const next = [...prev.hero.metrics];
      const [moved] = next.splice(idx, 1);
      if (!moved) return prev;
      next.splice(nextIdx, 0, moved);
      return { ...prev, hero: { ...prev.hero, metrics: next } };
    });
  }

  function moveVenture(idx: number, delta: -1 | 1) {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= ventures.length) return;
    setState((prev) => {
      const next = [...prev.ventures];
      const [moved] = next.splice(idx, 1);
      if (!moved) return prev;
      next.splice(nextIdx, 0, moved);
      return {
        ...prev,
        ventures: next.map((v, i) => ({ ...v, sortOrder: i + 1 })),
      };
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void saveDraft();
      }}
      className="space-y-6"
    >
      <AdminWorkspaceHeader
        eyebrow="IDENTITY · HOME HERO & VENTURES"
        title="Hero, KPI Strip, Ventures, Stack & Quote"
        description="Manage headline framing ([square brackets]), dynamic Hero KPI metrics, Ventures & Leadership cards, 6 isometric stack plates, Quote Band, and Bangla hero copy."
        actions={
          <EditorDraftActions
            isDirty={isDirty}
            saving={saving}
            reverting={reverting}
            onRevertToLive={revertToLive}
          />
        }
      />

      {/* Core Hero Copy */}
      <AdminFrostedCard className="space-y-4">
        <BilingualInput
          id="hero-headline"
          label="Headline"
          hint="Use [brackets] for accent color highlight"
          required
          valueEn={hero.headline}
          valueBn={bn.heroHeadlineBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              hero: { ...prev.hero, headline: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              bilingualOverrides: {
                ...prev.bilingualOverrides,
                heroHeadlineBn: v.trim() || null,
              },
            }))
          }
        />

        <BilingualTextarea
          id="hero-sub"
          label="Subheadline"
          required
          rows={2}
          valueEn={hero.subheadline}
          valueBn={bn.heroSubheadlineBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              hero: { ...prev.hero, subheadline: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              bilingualOverrides: {
                ...prev.bilingualOverrides,
                heroSubheadlineBn: v.trim() || null,
              },
            }))
          }
        />

        <BilingualInput
          id="hero-cta-1"
          label="Primary CTA Label"
          required
          valueEn={hero.primaryCtaLabel}
          valueBn={bn.heroPrimaryCtaBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              hero: { ...prev.hero, primaryCtaLabel: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              bilingualOverrides: {
                ...prev.bilingualOverrides,
                heroPrimaryCtaBn: v.trim() || null,
              },
            }))
          }
        />

        <BilingualInput
          id="hero-cta-2"
          label="Secondary CTA Label"
          required
          valueEn={hero.secondaryCtaLabel}
          valueBn={bn.heroSecondaryCtaBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              hero: { ...prev.hero, secondaryCtaLabel: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              bilingualOverrides: {
                ...prev.bilingualOverrides,
                heroSecondaryCtaBn: v.trim() || null,
              },
            }))
          }
        />
      </AdminFrostedCard>

      {/* Hero Metrics Strip CRUD */}
      <AdminFrostedCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Hero Architectural Metrics Strip ({hero.metrics.length} / 6)
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Rendered dynamically beneath the Hero actions on /.
            </p>
          </div>
          {hero.metrics.length < 6 ? (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  hero: {
                    ...prev.hero,
                    metrics: [
                      ...prev.hero.metrics,
                      {
                        label: "Focus",
                        value: "AI + Full-Stack",
                        detail: "Production builds",
                      },
                    ],
                  },
                }))
              }
            >
              <Plus className="size-3" />
              <span>Add Metric</span>
            </Button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {hero.metrics.map((metric, idx) => (
            <AdminNestedWell key={`${idx}-${metric.label}`} className="space-y-2.5 p-3.5">
              <div className="flex items-center justify-between border-b border-line pb-1.5 font-mono text-[10.5px] text-muted-foreground">
                <span>Metric 0{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveMetric(idx, -1)}
                    aria-label="Move metric up"
                    className="rounded-xs p-1 hover:text-foreground"
                  >
                    <ArrowUp className="size-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMetric(idx, 1)}
                    aria-label="Move metric down"
                    className="rounded-xs p-1 hover:text-foreground"
                  >
                    <ArrowDown className="size-3" />
                  </button>
                  {hero.metrics.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            metrics: prev.hero.metrics.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      aria-label="Remove metric"
                      className="rounded-xs p-1 hover:text-destructive"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  ) : null}
                </div>
              </div>

              <BilingualInput
                id={`metric-label-${idx}`}
                label="Label"
                required
                valueEn={metric.label}
                valueBn={metric.labelBn ?? ""}
                onChangeEn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      metrics: prev.hero.metrics.map((m, i) =>
                        i === idx ? { ...m, label: v } : m
                      ),
                    },
                  }))
                }
                onChangeBn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      metrics: prev.hero.metrics.map((m, i) =>
                        i === idx ? { ...m, labelBn: v.trim() || null } : m
                      ),
                    },
                  }))
                }
              />
              <BilingualInput
                id={`metric-val-${idx}`}
                label="Value"
                required
                valueEn={metric.value}
                valueBn={metric.valueBn ?? ""}
                onChangeEn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      metrics: prev.hero.metrics.map((m, i) =>
                        i === idx ? { ...m, value: v } : m
                      ),
                    },
                  }))
                }
                onChangeBn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      metrics: prev.hero.metrics.map((m, i) =>
                        i === idx ? { ...m, valueBn: v.trim() || null } : m
                      ),
                    },
                  }))
                }
              />
              <BilingualInput
                id={`metric-detail-${idx}`}
                label="Detail note"
                valueEn={metric.detail}
                valueBn={metric.detailBn ?? ""}
                onChangeEn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      metrics: prev.hero.metrics.map((m, i) =>
                        i === idx ? { ...m, detail: v } : m
                      ),
                    },
                  }))
                }
                onChangeBn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      metrics: prev.hero.metrics.map((m, i) =>
                        i === idx ? { ...m, detailBn: v.trim() || null } : m
                      ),
                    },
                  }))
                }
              />
            </AdminNestedWell>
          ))}
        </div>
      </AdminFrostedCard>

      {/* Ventures & Leadership CRUD */}
      <AdminFrostedCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Ventures &amp; Leadership Cards ({ventures.length} / 8)
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              <AdminCopyText>Displayed dynamically in Band 02 on / above System & Analytics.</AdminCopyText>
            </p>
          </div>
          {ventures.length < 8 ? (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  ventures: [
                    ...prev.ventures,
                    {
                      id: `venture-${Date.now()}`,
                      name: "New Venture",
                      role: "Partner & Engineering Lead",
                      period: "2026 – Present",
                      summary: "Describe engineering ownership and production scope.",
                      tags: ["Next.js", "TypeScript"],
                      url: null,
                      urlLabel: "Overview",
                      emblem: "software",
                      sortOrder: prev.ventures.length + 1,
                    },
                  ],
                }))
              }
            >
              <Plus className="size-3" />
              <span>Add Venture</span>
            </Button>
          ) : null}
        </div>

        <div className="space-y-3">
          {ventures.map((venture, idx) => (
            <AdminNestedWell key={venture.id} className="space-y-3 p-4">
              <div className="flex items-center justify-between border-b border-line pb-2">
                <span className="font-mono text-xs text-primary-text">
                  0{idx + 1} · {venture.name}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveVenture(idx, -1)}
                    aria-label={`Move ${venture.name} up`}
                    className="rounded-xs p-1 text-muted-foreground hover:text-foreground"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveVenture(idx, 1)}
                    aria-label={`Move ${venture.name} down`}
                    className="rounded-xs p-1 text-muted-foreground hover:text-foreground"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  {ventures.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          ventures: prev.ventures.filter((v) => v.id !== venture.id),
                        }))
                      }
                      aria-label={`Delete ${venture.name}`}
                      className="rounded-xs p-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>

              <BilingualInput
                id={`ven-name-${venture.id}`}
                label="Organization"
                required
                valueEn={venture.name}
                valueBn={venture.nameBn ?? ""}
                onChangeEn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id ? { ...item, name: v } : item
                    ),
                  }))
                }
                onChangeBn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id
                        ? { ...item, nameBn: v.trim() || null }
                        : item
                    ),
                  }))
                }
              />

              <BilingualInput
                id={`ven-role-${venture.id}`}
                label="Role"
                required
                valueEn={venture.role}
                valueBn={venture.roleBn ?? ""}
                onChangeEn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id ? { ...item, role: v } : item
                    ),
                  }))
                }
                onChangeBn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id
                        ? { ...item, roleBn: v.trim() || null }
                        : item
                    ),
                  }))
                }
              />

              <BilingualInput
                id={`ven-period-${venture.id}`}
                label="Verified Dates"
                required
                valueEn={venture.period}
                valueBn={venture.periodBn ?? ""}
                onChangeEn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id ? { ...item, period: v } : item
                    ),
                  }))
                }
                onChangeBn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id
                        ? { ...item, periodBn: v.trim() || null }
                        : item
                    ),
                  }))
                }
              />

              <BilingualTextarea
                id={`ven-sum-${venture.id}`}
                label="Summary"
                required
                rows={2}
                valueEn={venture.summary}
                valueBn={venture.summaryBn ?? ""}
                onChangeEn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id ? { ...item, summary: v } : item
                    ),
                  }))
                }
                onChangeBn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id
                        ? { ...item, summaryBn: v.trim() || null }
                        : item
                    ),
                  }))
                }
              />

              <BilingualInput
                id={`ven-urllbl-${venture.id}`}
                label="Link Label"
                required
                valueEn={venture.urlLabel}
                valueBn={venture.urlLabelBn ?? ""}
                onChangeEn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id ? { ...item, urlLabel: v } : item
                    ),
                  }))
                }
                onChangeBn={(v) =>
                  setState((prev) => ({
                    ...prev,
                    ventures: prev.ventures.map((item) =>
                      item.id === venture.id
                        ? { ...item, urlLabelBn: v.trim() || null }
                        : item
                    ),
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <AdminFieldLabel label="Emblem" />
                  <select
                    value={venture.emblem}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        ventures: prev.ventures.map((v) =>
                          v.id === venture.id
                            ? {
                                ...v,
                                emblem: e.target.value as (typeof VENTURE_EMBLEMS)[number],
                              }
                            : v
                        ),
                      }))
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    {VENTURE_EMBLEMS.map((emb) => (
                      <option key={emb} value={emb}>
                        {emb}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <AdminFieldLabel label="Link URL (optional)" />
                  <Input
                    value={venture.url ?? ""}
                    placeholder="https://... or blank"
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        ventures: prev.ventures.map((v) =>
                          v.id === venture.id
                            ? { ...v, url: e.target.value.trim() || null }
                            : v
                        ),
                      }))
                    }
                  />
                </div>

                <div>
                  <AdminFieldLabel label="Tags (comma)" />
                  <Input
                    value={venture.tags.join(", ")}
                    onChange={(e) => {
                      const items = e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean);
                      setState((prev) => ({
                        ...prev,
                        ventures: prev.ventures.map((v) =>
                          v.id === venture.id
                            ? { ...v, tags: items.length > 0 ? items : [e.target.value] }
                            : v
                        ),
                      }));
                    }}
                    required
                  />
                </div>
              </div>
            </AdminNestedWell>
          ))}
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
                  "rounded-xs border px-3 py-1 font-mono text-[11px] transition-colors",
                  idx === activeLayerIdx
                    ? "border-primary-line bg-primary-soft text-foreground"
                    : "border-line bg-(--cms-well) text-ink-soft hover:text-foreground"
                )}
              >
                {layer.index} {layer.title}
              </button>
            ))}
          </div>
        </div>

        {currentLayer ? (
          <div className="space-y-4">
            <BilingualInput
              id={`layer-title-${currentLayer.index}`}
              label="Layer Title"
              required
              valueEn={currentLayer.title}
              valueBn={currentLayer.titleBn ?? ""}
              onChangeEn={(v) =>
                updateCurrentLayer((l) => ({ ...l, title: v }))
              }
              onChangeBn={(v) =>
                updateCurrentLayer((l) => ({
                  ...l,
                  titleBn: v.trim() || null,
                }))
              }
            />

            <BilingualInput
              id={`layer-role-${currentLayer.index}`}
              label="Responsibility"
              required
              valueEn={currentLayer.role}
              valueBn={currentLayer.roleBn ?? ""}
              onChangeEn={(v) =>
                updateCurrentLayer((l) => ({ ...l, role: v }))
              }
              onChangeBn={(v) =>
                updateCurrentLayer((l) => ({
                  ...l,
                  roleBn: v.trim() || null,
                }))
              }
            />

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
        ) : null}
      </AdminFrostedCard>

      {/* Editorial Quote Band Editor */}
      <AdminFrostedCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Editorial Quote Band
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Mid-page manifesto pull-quote displayed on the home page between Work and Path.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-sm border border-line bg-(--cms-well) px-3 py-1.5 text-xs font-medium text-foreground">
            <Switch
              checked={quoteBand.enabled}
              onCheckedChange={(checked) =>
                setState((prev) => ({
                  ...prev,
                  quoteBand: { ...prev.quoteBand, enabled: checked },
                }))
              }
              aria-label="Enable editorial quote band on home page"
            />
            <span>{quoteBand.enabled ? "Visible on /" : "Hidden on /"}</span>
          </label>
        </div>

        <BilingualTextarea
          id="quote-text"
          label="Quote Text"
          hint={`${quoteBand.quote.length} / 360`}
          required
          rows={2}
          valueEn={quoteBand.quote}
          valueBn={bn.quoteTextBn ?? quoteBand.quoteBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              quoteBand: { ...prev.quoteBand, quote: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              quoteBand: { ...prev.quoteBand, quoteBn: v.trim() || null },
              bilingualOverrides: {
                ...prev.bilingualOverrides,
                quoteTextBn: v.trim() || null,
              },
            }))
          }
        />

        <div>
          <AdminFieldLabel htmlFor="quote-author" label="Attribution Author" />
          <Input
            id="quote-author"
            maxLength={100}
            value={quoteBand.author}
            onChange={(e) =>
              setState((prev) => ({
                ...prev,
                quoteBand: { ...prev.quoteBand, author: e.target.value },
              }))
            }
            required
          />
        </div>

        <BilingualInput
          id="quote-role"
          label="Role / Title"
          required
          valueEn={quoteBand.role}
          valueBn={quoteBand.roleBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              quoteBand: { ...prev.quoteBand, role: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              quoteBand: { ...prev.quoteBand, roleBn: v.trim() || null },
            }))
          }
        />

        <BilingualInput
          id="quote-context"
          label="Context Pill"
          hint="optional"
          valueEn={quoteBand.context ?? ""}
          valueBn={quoteBand.contextBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              quoteBand: { ...prev.quoteBand, context: v.trim() },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              quoteBand: { ...prev.quoteBand, contextBn: v.trim() || null },
            }))
          }
        />
      </AdminFrostedCard>
    </form>
  );
}

export function ContactEditor({
  initialContact,
  initialGlobalPresence,
}: {
  initialContact: SiteConfigPayload["contact"];
  initialGlobalPresence: SiteConfigPayload["globalPresence"];
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const { state, setState, isDirty, saving, reverting, saveDraft, revertToLive } =
    useSiteConfigSectionsDraft(
      ["contact", "globalPresence"],
      {
        contact: initialContact,
        globalPresence: initialGlobalPresence,
      },
      "Contact & Global Presence"
    );

  const value = state.contact;
  const presence = state.globalPresence;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void saveDraft();
      }}
      className="space-y-6"
    >
      <AdminWorkspaceHeader
        eyebrow={isBn ? "পরিচিতি · যোগাযোগ ও বিশ্বজুড়ে উপস্থিতি" : "IDENTITY · CONTACT & GLOBAL PRESENCE"}
        title={isBn ? "যোগাযোগের মাধ্যম ও বিশ্বজুড়ে উপস্থিতি" : "Contact Channels & Global Presence"}
        description={isBn
          ? "প্রকাশ্য ইমেইল, অনুমোদিত ব্যবসায়িক WhatsApp, কাজের সুযোগ এবং বিশ্বজুড়ে সহযোগিতার অঞ্চল পরিচালনা করুন। ব্যক্তিগত নম্বর বা আবাসিক ঠিকানা এখানে দেবেন না।"
          : "Manage the public email, approved business WhatsApp channel, availability note, and regional collaboration hubs. Keep personal numbers and residential addresses out of this public profile."}
        actions={
          <EditorDraftActions
            isDirty={isDirty}
            saving={saving}
            reverting={reverting}
            onRevertToLive={revertToLive}
          />
        }
      />

      <AdminFrostedCard className="space-y-5">
        <div>
          <AdminFieldLabel htmlFor="contact-email" label={isBn ? "প্রকাশ্য ইমেইল" : "Public Email"} />
          <Input
            id="contact-email"
            type="email"
            value={value.email}
            onChange={(e) =>
              setState((prev) => ({
                ...prev,
                contact: { ...prev.contact, email: e.target.value },
              }))
            }
            className="font-mono"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <AdminFieldLabel htmlFor="contact-whatsapp-number" label={isBn ? "ব্যবসায়িক WhatsApp নম্বর" : "Business WhatsApp number"} />
            <Input
              id="contact-whatsapp-number"
              type="tel"
              autoComplete="tel"
              value={value.whatsappNumber}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  contact: { ...prev.contact, whatsappNumber: e.target.value },
                }))
              }
              className="font-mono"
              required
            />
          </div>
          <div>
            <AdminFieldLabel htmlFor="contact-whatsapp-url" label={isBn ? "WhatsApp লিংক" : "WhatsApp link"} />
            <Input
              id="contact-whatsapp-url"
              type="url"
              inputMode="url"
              value={value.whatsappUrl}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  contact: { ...prev.contact, whatsappUrl: e.target.value },
                }))
              }
              className="font-mono"
              required
            />
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {isBn ? "ব্যবসায়িক যোগাযোগের জন্য প্রকাশ্য লিংক দিন।" : "Public business channel. Use the matching wa.me link."}
            </p>
          </div>
        </div>

        <BilingualTextarea
          id="contact-note"
          label={isBn ? "কাজের সুযোগ ও প্রাপ্যতা" : "Availability Note"}
          hint={`${value.availabilityNote.length} / 200`}
          required
          rows={3}
          valueEn={value.availabilityNote}
          valueBn={value.availabilityNoteBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              contact: { ...prev.contact, availabilityNote: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              contact: {
                ...prev.contact,
                availabilityNoteBn: v.trim() || null,
              },
            }))
          }
        />
      </AdminFrostedCard>

      {/* Global Presence & World Map Hubs Editor */}
      <AdminFrostedCard className="space-y-5">
        <div className="border-b border-line pb-3">
          <h2 className="text-base font-semibold text-foreground">
            {isBn ? "মানচিত্র ও সহযোগিতার অঞ্চল" : "World Map & Collaboration Hubs"}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isBn
              ? "হোম পেজের মানচিত্র, সময় অঞ্চল ও সহযোগিতার কেন্দ্রগুলো এখান থেকে সম্পাদনা করুন।"
              : "Edit the homepage map, time zones, and collaboration hubs here."}
          </p>
        </div>

        <BilingualInput
          id="gp-city"
          label="Base City"
          required
          valueEn={presence.baseCity}
          valueBn={presence.baseCityBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: { ...prev.globalPresence, baseCity: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: {
                ...prev.globalPresence,
                baseCityBn: v.trim() || null,
              },
            }))
          }
        />

        <BilingualInput
          id="gp-country"
          label="Base Country"
          required
          valueEn={presence.baseCountry}
          valueBn={presence.baseCountryBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: { ...prev.globalPresence, baseCountry: v },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: {
                ...prev.globalPresence,
                baseCountryBn: v.trim() || null,
              },
            }))
          }
        />

        <div>
          <AdminFieldLabel htmlFor="gp-tz" label="Timezone Label" />
          <Input
            id="gp-tz"
            value={presence.timezoneLabel}
            onChange={(e) =>
              setState((prev) => ({
                ...prev,
                globalPresence: {
                  ...prev.globalPresence,
                  timezoneLabel: e.target.value,
                },
              }))
            }
            className="font-mono"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <AdminFieldLabel htmlFor="gp-coords" label="Coordinates Display" />
            <Input
              id="gp-coords"
              value={presence.coordinatesLabel}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  globalPresence: {
                    ...prev.globalPresence,
                    coordinatesLabel: e.target.value,
                  },
                }))
              }
              className="font-mono"
              required
            />
          </div>
          <div>
            <AdminFieldLabel htmlFor="gp-lat" label="Base Latitude" />
            <Input
              id="gp-lat"
              type="number"
              step="0.0001"
              value={presence.baseLat}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  globalPresence: {
                    ...prev.globalPresence,
                    baseLat: Number.parseFloat(e.target.value) || 0,
                  },
                }))
              }
              className="font-mono"
              required
            />
          </div>
          <div>
            <AdminFieldLabel htmlFor="gp-lng" label="Base Longitude" />
            <Input
              id="gp-lng"
              type="number"
              step="0.0001"
              value={presence.baseLng}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  globalPresence: {
                    ...prev.globalPresence,
                    baseLng: Number.parseFloat(e.target.value) || 0,
                  },
                }))
              }
              className="font-mono"
              required
            />
          </div>
        </div>

        <BilingualInput
          id="gp-badge"
          label="Availability Badge"
          required
          valueEn={presence.availabilityBadge}
          valueBn={presence.availabilityBadgeBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: {
                ...prev.globalPresence,
                availabilityBadge: v,
              },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: {
                ...prev.globalPresence,
                availabilityBadgeBn: v.trim() || null,
              },
            }))
          }
        />

        <BilingualInput
          id="gp-sub"
          label="Map Subtitle"
          required
          valueEn={presence.subtitle}
          valueBn={presence.subtitleBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: {
                ...prev.globalPresence,
                subtitle: v,
              },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: {
                ...prev.globalPresence,
                subtitleBn: v.trim() || null,
              },
            }))
          }
        />

        <BilingualTextarea
          id="gp-summary"
          label="Map Summary"
          required
          rows={2}
          valueEn={presence.summary}
          valueBn={presence.summaryBn ?? ""}
          onChangeEn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: {
                ...prev.globalPresence,
                summary: v,
              },
            }))
          }
          onChangeBn={(v) =>
            setState((prev) => ({
              ...prev,
              globalPresence: {
                ...prev.globalPresence,
                summaryBn: v.trim() || null,
              },
            }))
          }
        />

        <div className="space-y-3 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Collaboration Hubs ({presence.hubs.length} / 8)
            </span>
            {presence.hubs.length < 8 ? (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    globalPresence: {
                      ...prev.globalPresence,
                      hubs: [
                        ...prev.globalPresence.hubs,
                        {
                          id: `hub-${Date.now()}`,
                          city: "Berlin",
                          timezone: "CET",
                          lat: 52.52,
                          lng: 13.4,
                        },
                      ],
                    },
                  }))
                }
              >
                <Plus className="size-3" />
                <span>Add Hub</span>
              </Button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {presence.hubs.map((hub) => (
              <AdminNestedWell key={hub.id} className="space-y-2.5 p-3.5">
                <div className="flex items-center justify-between border-b border-line pb-1.5">
                  <span className="font-mono text-xs text-primary-text">
                    {hub.city} ({hub.timezone})
                  </span>
                  {presence.hubs.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          globalPresence: {
                            ...prev.globalPresence,
                            hubs: prev.globalPresence.hubs.filter(
                              (h) => h.id !== hub.id
                            ),
                          },
                        }))
                      }
                      aria-label={`Remove ${hub.city}`}
                      className="rounded-xs p-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  ) : null}
                </div>

                <BilingualInput
                  id={`hub-city-${hub.id}`}
                  label="Hub City"
                  required
                  valueEn={hub.city}
                  valueBn={hub.cityBn ?? ""}
                  onChangeEn={(v) =>
                    setState((prev) => ({
                      ...prev,
                      globalPresence: {
                        ...prev.globalPresence,
                        hubs: prev.globalPresence.hubs.map((h) =>
                          h.id === hub.id ? { ...h, city: v } : h
                        ),
                      },
                    }))
                  }
                  onChangeBn={(v) =>
                    setState((prev) => ({
                      ...prev,
                      globalPresence: {
                        ...prev.globalPresence,
                        hubs: prev.globalPresence.hubs.map((h) =>
                          h.id === hub.id
                            ? { ...h, cityBn: v.trim() || null }
                            : h
                        ),
                      },
                    }))
                  }
                />

                <div className="grid grid-cols-3 gap-2">
                  <Input
                    value={hub.timezone}
                    placeholder="Timezone"
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        globalPresence: {
                          ...prev.globalPresence,
                          hubs: prev.globalPresence.hubs.map((h) =>
                            h.id === hub.id
                              ? { ...h, timezone: e.target.value }
                              : h
                          ),
                        },
                      }))
                    }
                    className="font-mono"
                    required
                  />
                  <Input
                    type="number"
                    step="0.01"
                    value={hub.lat}
                    placeholder="Lat"
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        globalPresence: {
                          ...prev.globalPresence,
                          hubs: prev.globalPresence.hubs.map((h) =>
                            h.id === hub.id
                              ? { ...h, lat: Number.parseFloat(e.target.value) || 0 }
                              : h
                          ),
                        },
                      }))
                    }
                    className="font-mono text-xs"
                    required
                  />
                  <Input
                    type="number"
                    step="0.01"
                    value={hub.lng}
                    placeholder="Lng"
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        globalPresence: {
                          ...prev.globalPresence,
                          hubs: prev.globalPresence.hubs.map((h) =>
                            h.id === hub.id
                              ? { ...h, lng: Number.parseFloat(e.target.value) || 0 }
                              : h
                          ),
                        },
                      }))
                    }
                    className="font-mono text-xs"
                    required
                  />
                </div>
              </AdminNestedWell>
            ))}
          </div>
        </div>
      </AdminFrostedCard>
    </form>
  );
}

export function ResumeEditor({
  initialResumeMeta,
  initialBiography,
  initialExperiences,
}: {
  initialResumeMeta: SiteConfigPayload["resumeMeta"];
  initialBiography: SiteConfigPayload["biography"];
  initialExperiences: ResumeExperienceOption[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const { state, setState, isDirty, saving, reverting, saveDraft, revertToLive } =
    useSiteConfigSectionsDraft(
      ["resumeMeta"],
      { resumeMeta: initialResumeMeta },
      "Résumé Meta"
    );
  const [experiences, setExperiences] = React.useState(initialExperiences);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const value = state.resumeMeta;

  async function handleToggleExperience(id: string, nextValue: boolean) {
    if (togglingId) return;
    setTogglingId(id);
    try {
      const result = await adminFetch<{
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(`/api/admin/experience/${id}`, {
        method: "PATCH",
        body: { showOnResume: nextValue },
      });

      if (!result.ok) {
        notify("error", result.error);
        return;
      }

      setExperiences((prev) =>
        prev.map((exp) =>
          exp.id === id ? { ...exp, showOnResume: nextValue } : exp
        )
      );
      if (result.data.revision) {
        applyRevisionUpdate(result.data.revision);
      }
      notify("success", "Updated experience visibility for /resume.");
    } catch {
      notify("error", "Unexpected error updating résumé visibility.");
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
          eyebrow="IDENTITY · RÉSUMÉ & CV"
          title="Printable A4 Résumé, Education & Experience"
          description="Edit executive summary, Dhaka Central University & academic education, role PDF visibility, and structured biography displayed across /resume."
          actions={
            <EditorDraftActions
              isDirty={isDirty}
              saving={saving}
              reverting={reverting}
              onRevertToLive={revertToLive}
            />
          }
        />

        <AdminFrostedCard className="space-y-5">
          <BilingualInput
            id="res-headline"
            label="Résumé Headline"
            required
            valueEn={value.headline}
            valueBn={value.headlineBn ?? ""}
            onChangeEn={(v) =>
              setState((prev) => ({
                ...prev,
                resumeMeta: { ...prev.resumeMeta, headline: v },
              }))
            }
            onChangeBn={(v) =>
              setState((prev) => ({
                ...prev,
                resumeMeta: { ...prev.resumeMeta, headlineBn: v.trim() || null },
              }))
            }
          />

          <BilingualTextarea
            id="res-summary"
            label="Executive Summary"
            hint={`${value.summary.length} / 600`}
            required
            rows={4}
            valueEn={value.summary}
            valueBn={value.summaryBn ?? ""}
            onChangeEn={(v) =>
              setState((prev) => ({
                ...prev,
                resumeMeta: { ...prev.resumeMeta, summary: v },
              }))
            }
            onChangeBn={(v) =>
              setState((prev) => ({
                ...prev,
                resumeMeta: { ...prev.resumeMeta, summaryBn: v.trim() || null },
              }))
            }
          />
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

      <BiographyEditorCard
        initialBiography={initialBiography}
        defaultTab="education"
      />
    </div>
  );
}
