import type { SiteConfigPayload } from "@/lib/validations";

export type DiffSectionName =
  | "Identity"
  | "SEO"
  | "Hero"
  | "Stack Layers"
  | "Contact"
  | "Résumé";

export interface SiteConfigDiffItem {
  section: DiffSectionName;
  field: string;
  label: string;
  liveValue: string;
  draftValue: string;
}

function formatDiffValue(value: string | string[] | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return "(empty)";
  }
  if (Array.isArray(value)) {
    return value.join(" · ");
  }
  return value;
}

function pushIfChanged(
  diffs: SiteConfigDiffItem[],
  section: DiffSectionName,
  field: string,
  label: string,
  liveRaw: string | string[] | null | undefined,
  draftRaw: string | string[] | null | undefined
): void {
  const liveValue = formatDiffValue(liveRaw);
  const draftValue = formatDiffValue(draftRaw);
  if (liveValue !== draftValue) {
    diffs.push({
      section,
      field,
      label,
      liveValue,
      draftValue,
    });
  }
}

export function computeSiteConfigDiff(
  draft: SiteConfigPayload,
  live: SiteConfigPayload
): SiteConfigDiffItem[] {
  const diffs: SiteConfigDiffItem[] = [];

  // Identity
  pushIfChanged(diffs, "Identity", "identity.fullName", "Full Name", live.identity.fullName, draft.identity.fullName);
  pushIfChanged(diffs, "Identity", "identity.handle", "Handle", live.identity.handle, draft.identity.handle);
  pushIfChanged(diffs, "Identity", "identity.monogram", "Monogram", live.identity.monogram, draft.identity.monogram);
  pushIfChanged(diffs, "Identity", "identity.title", "Positioning Title", live.identity.title, draft.identity.title);
  pushIfChanged(diffs, "Identity", "identity.location", "Location", live.identity.location, draft.identity.location);
  pushIfChanged(diffs, "Identity", "identity.timezone", "Timezone", live.identity.timezone, draft.identity.timezone);
  pushIfChanged(diffs, "Identity", "identity.avatarUrl", "Avatar URL", live.identity.avatarUrl, draft.identity.avatarUrl);
  pushIfChanged(diffs, "Identity", "identity.philosophy", "Philosophy", live.identity.philosophy, draft.identity.philosophy);
  pushIfChanged(diffs, "Identity", "identity.statusLabel", "Status Pill Label", live.identity.statusLabel, draft.identity.statusLabel);

  // SEO
  pushIfChanged(diffs, "SEO", "seo.siteUrl", "Canonical Site URL", live.seo.siteUrl, draft.seo.siteUrl);
  pushIfChanged(diffs, "SEO", "seo.title", "Site Title", live.seo.title, draft.seo.title);
  pushIfChanged(diffs, "SEO", "seo.description", "Meta Description", live.seo.description, draft.seo.description);
  pushIfChanged(diffs, "SEO", "seo.ogImageUrl", "Open Graph Image URL", live.seo.ogImageUrl, draft.seo.ogImageUrl);

  // Hero
  pushIfChanged(diffs, "Hero", "hero.headline", "Headline", live.hero.headline, draft.hero.headline);
  pushIfChanged(diffs, "Hero", "hero.subheadline", "Subheadline", live.hero.subheadline, draft.hero.subheadline);
  pushIfChanged(diffs, "Hero", "hero.primaryCtaLabel", "Primary CTA Label", live.hero.primaryCtaLabel, draft.hero.primaryCtaLabel);
  pushIfChanged(diffs, "Hero", "hero.secondaryCtaLabel", "Secondary CTA Label", live.hero.secondaryCtaLabel, draft.hero.secondaryCtaLabel);

  // 6 Stack Layers
  for (let i = 0; i < 6; i++) {
    const liveLayer = live.stackLayers[i];
    const draftLayer = draft.stackLayers[i];
    if (!liveLayer || !draftLayer) continue;
    const prefix = `Layer ${draftLayer.index} (${draftLayer.title})`;
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.title`, `${prefix} Title`, liveLayer.title, draftLayer.title);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.role`, `${prefix} Responsibility`, liveLayer.role, draftLayer.role);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.stack`, `${prefix} Stack`, liveLayer.stack, draftLayer.stack);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.trace`, `${prefix} Trace`, liveLayer.trace, draftLayer.trace);
  }

  // Contact
  pushIfChanged(diffs, "Contact", "contact.email", "Contact Email", live.contact.email, draft.contact.email);
  pushIfChanged(diffs, "Contact", "contact.availabilityNote", "Availability Note", live.contact.availabilityNote, draft.contact.availabilityNote);

  // Resume Meta
  pushIfChanged(diffs, "Résumé", "resumeMeta.headline", "Résumé Headline", live.resumeMeta.headline, draft.resumeMeta.headline);
  pushIfChanged(diffs, "Résumé", "resumeMeta.summary", "Résumé Summary", live.resumeMeta.summary, draft.resumeMeta.summary);

  return diffs;
}
