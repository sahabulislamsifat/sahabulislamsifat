import { z } from "zod";

export const THEME_MODES = ["light", "dark", "auto"] as const;
export const RESOLVED_THEMES = ["light", "dark"] as const;
export const ACCENT_IDS = [
  "cobalt",
  "sky",
  "azure",
  "tangerine",
  "violet",
  "mint",
] as const;

export const themeModeSchema = z.enum(THEME_MODES);
export const resolvedThemeSchema = z.enum(RESOLVED_THEMES);
export const accentIdSchema = z.enum(ACCENT_IDS);

export type ThemeMode = z.infer<typeof themeModeSchema>;
export type ResolvedTheme = z.infer<typeof resolvedThemeSchema>;
export type AccentId = z.infer<typeof accentIdSchema>;

export const DEFAULT_THEME_MODE: ThemeMode = "dark";
export const DEFAULT_RESOLVED_THEME: ResolvedTheme = "dark";
export const DEFAULT_ACCENT: AccentId = "sky";

export const THEME_COLORS = {
  light: "#fbfbfd",
  dark: "#0a0a0c",
} as const;

export const THEME_STORAGE_KEY = "theme";
export const ACCENT_STORAGE_KEY = "accent";

export interface AccentOption {
  id: AccentId;
  label: string;
  swatch: string;
  darkSwatch: string;
}

export const ACCENT_OPTIONS: readonly AccentOption[] = [
  { id: "cobalt", label: "Cobalt", swatch: "#0066d6", darkSwatch: "#86aaf0" },
  { id: "sky", label: "Sky", swatch: "#00739e", darkSwatch: "#81bed2" },
  { id: "azure", label: "Azure", swatch: "#4b55e0", darkSwatch: "#a5a8ee" },
  {
    id: "tangerine",
    label: "Tangerine",
    swatch: "#c2410c",
    darkSwatch: "#eab091",
  },
  { id: "violet", label: "Violet", swatch: "#7c3aed", darkSwatch: "#bfa7ed" },
  { id: "mint", label: "Mint", swatch: "#047857", darkSwatch: "#83c8ad" },
] as const;

export const THEME_MODE_LABELS: Record<ThemeMode, string> = {
  light: "Light",
  dark: "Dark",
  auto: "Auto",
};

export function parseThemeMode(value: unknown): ThemeMode {
  const parsed = themeModeSchema.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_THEME_MODE;
}

export function parseAccentId(value: unknown): AccentId {
  const parsed = accentIdSchema.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_ACCENT;
}

export function resolveThemeMode(
  mode: ThemeMode,
  prefersDark: boolean
): ResolvedTheme {
  if (mode === "auto") {
    return prefersDark ? "dark" : "light";
  }
  return mode;
}

/**
 * Generates the synchronous blocking inline `<head>` script that hydrates
 * `data-theme`, `data-theme-resolved`, `.dark`, `data-accent`, and `<meta name="theme-color">`
 * onto `<html>` before first paint to prevent FOUC.
 */
export function buildThemeInitScript(): string {
  return `(function(){try{var d=document.documentElement;var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var m=(t==="light"||t==="dark"||t==="auto")?t:${JSON.stringify(DEFAULT_THEME_MODE)};var r=m==="auto"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):m;var a=localStorage.getItem(${JSON.stringify(ACCENT_STORAGE_KEY)});var v=${JSON.stringify(ACCENT_IDS)};d.dataset.theme=m;d.dataset.themeResolved=r;d.classList.toggle("dark",r==="dark");d.dataset.accent=v.indexOf(a)!==-1?a:${JSON.stringify(DEFAULT_ACCENT)};var mc=document.querySelector('meta[name="theme-color"]');if(mc)mc.setAttribute("content",r==="dark"?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)});}catch(e){var d=document.documentElement;d.dataset.theme=${JSON.stringify(DEFAULT_THEME_MODE)};d.dataset.themeResolved=${JSON.stringify(DEFAULT_RESOLVED_THEME)};d.classList.toggle("dark",${JSON.stringify(DEFAULT_RESOLVED_THEME)}==="dark");d.dataset.accent=${JSON.stringify(DEFAULT_ACCENT)};}})();`;
}
