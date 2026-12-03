export type Locale = "en" | "bn";

export const LOCALE_STORAGE_KEY = "portfolio-locale";
export const DEFAULT_LOCALE: Locale = "en";

/**
 * Pure first-visit and persisted locale resolution helper.
 * Respects explicit saved preference first; otherwise selects "bn" when the
 * user's browser language starts with "bn" (e.g., bn-BD, bn-IN, bn).
 */
export function resolveInitialLocale(
  savedLocale: string | null | undefined,
  browserLanguages?: readonly string[] | string | null
): Locale {
  if (savedLocale === "en" || savedLocale === "bn") {
    return savedLocale;
  }

  const candidateList: readonly string[] = Array.isArray(browserLanguages)
    ? browserLanguages
    : typeof browserLanguages === "string" && browserLanguages.trim().length > 0
      ? [browserLanguages]
      : [];

  const firstLang = candidateList
    .find((entry) => typeof entry === "string" && entry.trim().length > 0)
    ?.trim()
    .toLowerCase();

  if (firstLang && (firstLang === "bn" || firstLang.startsWith("bn-"))) {
    return "bn";
  }

  return DEFAULT_LOCALE;
}

