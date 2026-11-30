"use client";

import * as React from "react";
import {
  ACCENT_STORAGE_KEY,
  DEFAULT_ACCENT,
  DEFAULT_RESOLVED_THEME,
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
  parseAccentId,
  parseThemeMode,
  resolveThemeMode,
  type AccentId,
  type ResolvedTheme,
  type ThemeMode,
} from "@/lib/theme";

interface ThemeSnapshot {
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  accent: AccentId;
}

interface ThemeContextValue extends ThemeSnapshot {
  setThemeMode: (mode: ThemeMode) => void;
  setAccent: (accent: AccentId) => void;
}

const SERVER_SNAPSHOT: ThemeSnapshot = {
  themeMode: DEFAULT_THEME_MODE,
  resolvedTheme: DEFAULT_RESOLVED_THEME,
  accent: DEFAULT_ACCENT,
};

let cachedSnapshot: ThemeSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function getPrefersDark(): boolean {
  if (typeof window === "undefined") {
    return true;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function safeReadStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
}

function applyRootDataset(resolvedTheme: ResolvedTheme, accent: AccentId): void {
  if (typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  if (root.dataset.theme !== resolvedTheme) {
    root.dataset.theme = resolvedTheme;
  }
  if (root.dataset.accent !== accent) {
    root.dataset.accent = accent;
  }
}

function readClientSnapshot(): ThemeSnapshot {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  const themeMode = parseThemeMode(safeReadStorage(THEME_STORAGE_KEY));
  const resolvedTheme = resolveThemeMode(themeMode, getPrefersDark());
  const accent = parseAccentId(safeReadStorage(ACCENT_STORAGE_KEY));

  if (
    cachedSnapshot.themeMode === themeMode &&
    cachedSnapshot.resolvedTheme === resolvedTheme &&
    cachedSnapshot.accent === accent
  ) {
    return cachedSnapshot;
  }

  cachedSnapshot = { themeMode, resolvedTheme, accent };
  return cachedSnapshot;
}

function getServerSnapshot(): ThemeSnapshot {
  return SERVER_SNAPSHOT;
}

function emitThemeChange(): void {
  const next = readClientSnapshot();
  applyRootDataset(next.resolvedTheme, next.accent);
  for (const listener of listeners) {
    listener();
  }
}

function subscribeThemeStore(callback: () => void): () => void {
  listeners.add(callback);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(callback);
    };
  }

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === THEME_STORAGE_KEY ||
      event.key === ACCENT_STORAGE_KEY
    ) {
      emitThemeChange();
    }
  };

  const handleMediaChange = () => {
    emitThemeChange();
  };

  window.addEventListener("storage", handleStorage);
  mediaQuery.addEventListener("change", handleMediaChange);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
    mediaQuery.removeEventListener("change", handleMediaChange);
  };
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const snapshot = React.useSyncExternalStore(
    subscribeThemeStore,
    readClientSnapshot,
    getServerSnapshot
  );

  const setThemeMode = React.useCallback((nextMode: ThemeMode) => {
    const validatedMode = parseThemeMode(nextMode);
    safeWriteStorage(THEME_STORAGE_KEY, validatedMode);
    emitThemeChange();
  }, []);

  const setAccent = React.useCallback((nextAccent: AccentId) => {
    const validatedAccent = parseAccentId(nextAccent);
    safeWriteStorage(ACCENT_STORAGE_KEY, validatedAccent);
    emitThemeChange();
  }, []);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      themeMode: snapshot.themeMode,
      resolvedTheme: snapshot.resolvedTheme,
      accent: snapshot.accent,
      setThemeMode,
      setAccent,
    }),
    [snapshot, setThemeMode, setAccent]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
