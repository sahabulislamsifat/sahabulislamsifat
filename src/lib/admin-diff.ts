import type { SiteConfigPayload } from "@/lib/validations";

export type DiffSectionName =
  | "Identity"
  | "SEO"
  | "Hero"
  | "Stack Layers"
  | "Quote Band"
  | "Ventures"
  | "Global Presence"
  | "Biography"
  | "Bilingual"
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
  pushIfChanged(diffs, "Identity", "identity.terminalHandle", "Terminal Handle", live.identity.terminalHandle, draft.identity.terminalHandle);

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
  pushIfChanged(
    diffs,
    "Hero",
    "hero.metrics",
    "Hero KPI Metrics",
    live.hero.metrics.map((m) => `${m.label}:${m.value}`),
    draft.hero.metrics.map((m) => `${m.label}:${m.value}`)
  );

  // 6 Stack Layers
  for (let i = 0; i < 6; i++) {
    const liveLayer = live.stackLayers[i];
    const draftLayer = draft.stackLayers[i];
    if (!liveLayer || !draftLayer) continue;
    const prefix = `Layer ${draftLayer.index} (${draftLayer.title})`;
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.title`, `${prefix} Title`, liveLayer.title, draftLayer.title);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.titleBn`, `${prefix} Title (বাংলা)`, liveLayer.titleBn, draftLayer.titleBn);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.role`, `${prefix} Responsibility`, liveLayer.role, draftLayer.role);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.roleBn`, `${prefix} Responsibility (বাংলা)`, liveLayer.roleBn, draftLayer.roleBn);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.stack`, `${prefix} Stack`, liveLayer.stack, draftLayer.stack);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.trace`, `${prefix} Trace`, liveLayer.trace, draftLayer.trace);
    pushIfChanged(diffs, "Stack Layers", `stackLayers.${i}.traceBn`, `${prefix} Trace (বাংলা)`, liveLayer.traceBn, draftLayer.traceBn);
  }

  // Quote Band
  pushIfChanged(
    diffs,
    "Quote Band",
    "quoteBand.enabled",
    "Quote Band Enabled",
    live.quoteBand.enabled ? "Enabled" : "Hidden",
    draft.quoteBand.enabled ? "Enabled" : "Hidden"
  );
  pushIfChanged(diffs, "Quote Band", "quoteBand.quote", "Editorial Quote", live.quoteBand.quote, draft.quoteBand.quote);
  pushIfChanged(diffs, "Quote Band", "quoteBand.quoteBn", "Editorial Quote (বাংলা)", live.quoteBand.quoteBn, draft.quoteBand.quoteBn);
  pushIfChanged(diffs, "Quote Band", "quoteBand.author", "Quote Author", live.quoteBand.author, draft.quoteBand.author);
  pushIfChanged(diffs, "Quote Band", "quoteBand.role", "Quote Role", live.quoteBand.role, draft.quoteBand.role);
  pushIfChanged(diffs, "Quote Band", "quoteBand.roleBn", "Quote Role (বাংলা)", live.quoteBand.roleBn, draft.quoteBand.roleBn);
  pushIfChanged(diffs, "Quote Band", "quoteBand.context", "Quote Context", live.quoteBand.context, draft.quoteBand.context);
  pushIfChanged(diffs, "Quote Band", "quoteBand.contextBn", "Quote Context (বাংলা)", live.quoteBand.contextBn, draft.quoteBand.contextBn);

  // Contact
  pushIfChanged(diffs, "Contact", "contact.email", "Contact Email", live.contact.email, draft.contact.email);
  pushIfChanged(diffs, "Contact", "contact.availabilityNote", "Availability Note", live.contact.availabilityNote, draft.contact.availabilityNote);
  pushIfChanged(diffs, "Contact", "contact.availabilityNoteBn", "Availability Note (বাংলা)", live.contact.availabilityNoteBn, draft.contact.availabilityNoteBn);

  // Ventures
  pushIfChanged(
    diffs,
    "Ventures",
    "ventures",
    "Venture Cards",
    live.ventures.map((v) => `${v.name}${v.nameBn ? `/${v.nameBn}` : ""} (${v.period})`),
    draft.ventures.map((v) => `${v.name}${v.nameBn ? `/${v.nameBn}` : ""} (${v.period})`)
  );

  // Global Presence
  pushIfChanged(
    diffs,
    "Global Presence",
    "globalPresence.base",
    "Base Location & Timezone",
    `${live.globalPresence.baseCity}, ${live.globalPresence.baseCountry} · ${live.globalPresence.timezoneLabel}`,
    `${draft.globalPresence.baseCity}, ${draft.globalPresence.baseCountry} · ${draft.globalPresence.timezoneLabel}`
  );
  pushIfChanged(
    diffs,
    "Global Presence",
    "globalPresence.hubs",
    "Collaboration Hubs",
    live.globalPresence.hubs.map((h) => `${h.city} (${h.timezone})`),
    draft.globalPresence.hubs.map((h) => `${h.city} (${h.timezone})`)
  );

  // Resume Meta
  pushIfChanged(diffs, "Résumé", "resumeMeta.headline", "Résumé Headline", live.resumeMeta.headline, draft.resumeMeta.headline);
  pushIfChanged(diffs, "Résumé", "resumeMeta.headlineBn", "Résumé Headline (বাংলা)", live.resumeMeta.headlineBn, draft.resumeMeta.headlineBn);
  pushIfChanged(diffs, "Résumé", "resumeMeta.summary", "Résumé Summary", live.resumeMeta.summary, draft.resumeMeta.summary);
  pushIfChanged(diffs, "Résumé", "resumeMeta.summaryBn", "Résumé Summary (বাংলা)", live.resumeMeta.summaryBn, draft.resumeMeta.summaryBn);

  // Biography
  pushIfChanged(
    diffs,
    "Biography",
    "biography.education",
    "Academic History",
    live.biography.education.map((e) => `${e.degree} @ ${e.institution} (${e.period})`),
    draft.biography.education.map((e) => `${e.degree} @ ${e.institution} (${e.period})`)
  );
  pushIfChanged(
    diffs,
    "Biography",
    "biography.teaching",
    "Teaching Experience",
    `${live.biography.teaching.role} (${live.biography.teaching.period}): ${live.biography.teaching.summary}`,
    `${draft.biography.teaching.role} (${draft.biography.teaching.period}): ${draft.biography.teaching.summary}`
  );
  pushIfChanged(
    diffs,
    "Biography",
    "biography.community",
    "Community & Volunteering",
    live.biography.community.map((c) => `${c.organization} (${c.role})`),
    draft.biography.community.map((c) => `${c.organization} (${c.role})`)
  );
  pushIfChanged(
    diffs,
    "Biography",
    "biography.roots",
    "Roots, Languages & Soft Skills",
    `${live.biography.roots.hometown} -> ${live.biography.roots.currentBase} · ${live.biography.roots.languages.map((l) => l.name).join(", ")}`,
    `${draft.biography.roots.hometown} -> ${draft.biography.roots.currentBase} · ${draft.biography.roots.languages.map((l) => l.name).join(", ")}`
  );

  // Bilingual Overrides
  pushIfChanged(diffs, "Bilingual", "bilingualOverrides.seoTitleBn", "SEO Title (বাংলা)", live.bilingualOverrides.seoTitleBn, draft.bilingualOverrides.seoTitleBn);
  pushIfChanged(diffs, "Bilingual", "bilingualOverrides.seoDescriptionBn", "Meta Description (বাংলা)", live.bilingualOverrides.seoDescriptionBn, draft.bilingualOverrides.seoDescriptionBn);
  pushIfChanged(diffs, "Bilingual", "bilingualOverrides.identityLocationBn", "Location (বাংলা)", live.bilingualOverrides.identityLocationBn, draft.bilingualOverrides.identityLocationBn);
  pushIfChanged(diffs, "Bilingual", "bilingualOverrides.heroEyebrowBn", "Hero Eyebrow (বাংলা)", live.bilingualOverrides.heroEyebrowBn, draft.bilingualOverrides.heroEyebrowBn);
  pushIfChanged(diffs, "Bilingual", "bilingualOverrides.heroHeadlineBn", "Hero Headline (বাংলা)", live.bilingualOverrides.heroHeadlineBn, draft.bilingualOverrides.heroHeadlineBn);
  pushIfChanged(diffs, "Bilingual", "bilingualOverrides.heroSubheadlineBn", "Hero Subheadline (বাংলা)", live.bilingualOverrides.heroSubheadlineBn, draft.bilingualOverrides.heroSubheadlineBn);
  pushIfChanged(diffs, "Bilingual", "bilingualOverrides.identityTitleBn", "Positioning Title (বাংলা)", live.bilingualOverrides.identityTitleBn, draft.bilingualOverrides.identityTitleBn);
  pushIfChanged(diffs, "Bilingual", "bilingualOverrides.quoteTextBn", "Quote Text (বাংলা)", live.bilingualOverrides.quoteTextBn, draft.bilingualOverrides.quoteTextBn);

  return diffs;
}

function canonicalValueEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    return false;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i++) {
      if (!canonicalValueEqual(a[i], b[i])) return false;
    }
    return true;
  }

  const keysA = Object.keys(a as Record<string, unknown>).filter((k) => {
    const val = (a as Record<string, unknown>)[k];
    return val !== undefined && val !== null;
  });
  const keysB = Object.keys(b as Record<string, unknown>).filter((k) => {
    const val = (b as Record<string, unknown>)[k];
    return val !== undefined && val !== null;
  });
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!(key in (b as Record<string, unknown>))) return false;
    if (
      !canonicalValueEqual(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key]
      )
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Pure structural equality comparison between draft and live SiteConfig payloads
 * ignoring object key serialization order.
 */
export function areSiteConfigPayloadsEqual(
  draft: SiteConfigPayload,
  live: SiteConfigPayload
): boolean {
  return canonicalValueEqual(draft, live);
}

/**
 * Smart Auto-Sync detector: draft stays ahead only if SiteConfig content actually differs
 * from Live or relational entities were mutated after the last publish timestamp.
 */
export function computeEffectiveHasUnpublished(
  draft: SiteConfigPayload,
  live: SiteConfigPayload,
  pendingEntityMutations: number
): boolean {
  return pendingEntityMutations > 0 || !areSiteConfigPayloadsEqual(draft, live);
}
