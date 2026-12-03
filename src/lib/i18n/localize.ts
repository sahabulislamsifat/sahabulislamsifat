import type { Locale } from "@/lib/i18n/locale";

/**
 * Resolve localized text cleanly with automatic fallback to English
 * whenever the selected locale is "en" or the Bangla field is null/empty/whitespace.
 */
export function pickLocalized(
  locale: Locale,
  enValue: string,
  bnValue?: string | null
): string {
  if (locale === "bn" && typeof bnValue === "string") {
    const trimmed = bnValue.trim();
    if (trimmed.length > 0) {
      return trimmed;
    }
  }
  return enValue;
}

/** Alias preserving clear public naming for localized text selection with EN fallback. */
export const pickLocalizedText = pickLocalized;

/**
 * Resolve localized string arrays with non-empty array check before falling back to EN.
 */
export function pickLocalizedList(
  locale: Locale,
  enItems: readonly string[],
  bnItems?: readonly string[] | null
): readonly string[] {
  if (locale === "bn" && Array.isArray(bnItems)) {
    const cleaned = bnItems.map((s) => s.trim()).filter(Boolean);
    if (cleaned.length > 0) {
      return cleaned;
    }
  }
  return enItems;
}

/**
 * Normalize optional bilingual strings for persistence so blank strings become SQL NULL.
 */
export function normalizeOptionalBn(
  value: string | null | undefined
): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
