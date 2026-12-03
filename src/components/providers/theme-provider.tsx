"use client";

import * as React from "react";
import {
  ACCENT_STORAGE_KEY,
  DEFAULT_ACCENT,
  DEFAULT_RESOLVED_THEME,
  DEFAULT_THEME_MODE,
  THEME_COLORS,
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
  transitioning: boolean;
}

interface ThemeContextValue extends ThemeSnapshot {
  setThemeMode: (mode: ThemeMode, origin?: Element | null) => Promise<void>;
  setAccent: (accent: AccentId, origin?: Element | null) => Promise<void>;
}

const SERVER_SNAPSHOT: ThemeSnapshot = {
  themeMode: DEFAULT_THEME_MODE,
  resolvedTheme: DEFAULT_RESOLVED_THEME,
  accent: DEFAULT_ACCENT,
  transitioning: false,
};

let cachedSnapshot: ThemeSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    finished: Promise<void>;
    skipTransition: () => void;
  };
};

let activeTransition: ReturnType<
  NonNullable<ViewTransitionDocument["startViewTransition"]>
> | null = null;
let fallbackTimer: number | null = null;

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

function syncThemeColor(resolvedTheme: ResolvedTheme): void {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLORS[resolvedTheme]);
}

function applyRootDataset(
  themeMode: ThemeMode,
  resolvedTheme: ResolvedTheme,
  accent: AccentId
): void {
  if (typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  if (root.dataset.theme !== themeMode) {
    root.dataset.theme = themeMode;
  }
  if (root.dataset.themeResolved !== resolvedTheme) {
    root.dataset.themeResolved = resolvedTheme;
  }
  root.classList.toggle("dark", resolvedTheme === "dark");
  if (root.dataset.accent !== accent) {
    root.dataset.accent = accent;
  }
  syncThemeColor(resolvedTheme);
}

function readClientSnapshot(): ThemeSnapshot {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  const themeMode = parseThemeMode(safeReadStorage(THEME_STORAGE_KEY));
  const resolvedTheme = resolveThemeMode(themeMode, getPrefersDark());
  const accent = parseAccentId(safeReadStorage(ACCENT_STORAGE_KEY));
  const transitioning = Boolean(document.documentElement.dataset.themeTransitioning);

  if (
    cachedSnapshot.themeMode === themeMode &&
    cachedSnapshot.resolvedTheme === resolvedTheme &&
    cachedSnapshot.accent === accent &&
    cachedSnapshot.transitioning === transitioning
  ) {
    return cachedSnapshot;
  }

  cachedSnapshot = { themeMode, resolvedTheme, accent, transitioning };
  return cachedSnapshot;
}

function getServerSnapshot(): ThemeSnapshot {
  return SERVER_SNAPSHOT;
}

function emitThemeChange(): void {
  const next = readClientSnapshot();
  applyRootDataset(next.themeMode, next.resolvedTheme, next.accent);
  for (const listener of listeners) {
    listener();
  }
}

function runAppearanceTransition(
  update: () => void,
  origin?: Element | null
): Promise<void> {
  if (typeof document === "undefined") {
    update();
    return Promise.resolve();
  }

  const root = document.documentElement;
  const docWithVt = document as ViewTransitionDocument;

  const clearFallback = () => {
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    if (root.dataset.themeTransitioning === "fallback") {
      delete root.dataset.themeTransitioning;
    }
    root.style.removeProperty("--theme-transition-from");
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    clearFallback();
    update();
    return Promise.resolve();
  }

  if (!docWithVt.startViewTransition) {
    clearFallback();
    root.style.setProperty(
      "--theme-transition-from",
      getComputedStyle(document.body).backgroundColor
    );
    root.dataset.themeTransitioning = "fallback";
    emitThemeChange();
    update();
    return new Promise((resolve) => {
      fallbackTimer = window.setTimeout(() => {
        clearFallback();
        emitThemeChange();
        resolve();
      }, 420);
    });
  }

  activeTransition?.skipTransition();
  activeTransition = null;
  clearFallback();

  const rect = origin?.isConnected ? origin.getBoundingClientRect() : undefined;
  root.style.setProperty(
    "--theme-toggle-x",
    rect ? `${rect.left + rect.width / 2}px` : `${window.innerWidth / 2}px`
  );
  root.style.setProperty(
    "--theme-toggle-y",
    rect ? `${rect.top + rect.height / 2}px` : "0px"
  );
  root.dataset.themeTransitioning = "view";
  emitThemeChange();

  const clear = () => {
    delete root.dataset.themeTransitioning;
    root.style.removeProperty("--theme-toggle-x");
    root.style.removeProperty("--theme-toggle-y");
    emitThemeChange();
  };

  try {
    const transition = docWithVt.startViewTransition(update);
    activeTransition = transition;
    const settle = () => {
      if (activeTransition === transition) {
        activeTransition = null;
        clear();
      }
    };
    return transition.finished.then(settle, settle);
  } catch {
    clear();
    update();
    return Promise.resolve();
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

  const setThemeMode = React.useCallback(
    async (nextMode: ThemeMode, origin?: Element | null) => {
      const validatedMode = parseThemeMode(nextMode);
      const update = () => {
        safeWriteStorage(THEME_STORAGE_KEY, validatedMode);
        emitThemeChange();
      };
      if (!origin) {
        update();
        return;
      }
      await runAppearanceTransition(update, origin);
    },
    []
  );

  const setAccent = React.useCallback(
    async (nextAccent: AccentId, origin?: Element | null) => {
      const validatedAccent = parseAccentId(nextAccent);
      const update = () => {
        safeWriteStorage(ACCENT_STORAGE_KEY, validatedAccent);
        emitThemeChange();
      };
      if (!origin) {
        update();
        return;
      }
      await runAppearanceTransition(update, origin);
    },
    []
  );

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      themeMode: snapshot.themeMode,
      resolvedTheme: snapshot.resolvedTheme,
      accent: snapshot.accent,
      transitioning: snapshot.transitioning,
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
