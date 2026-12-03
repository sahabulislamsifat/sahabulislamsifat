"use client";

import * as React from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  resolveInitialLocale,
  type Locale,
} from "@/lib/i18n/locale";
import { getMessages, type LocaleMessages } from "@/lib/i18n/messages";

interface LocaleContextValue {
  locale: Locale;
  messages: LocaleMessages;
  setLocale: (next: Locale) => void;
}

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

const subscribeHydration = () => () => undefined;
const getHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // Match the server's English snapshot through the first client render.
  const [locale, setLocaleState] = React.useState<Locale>(DEFAULT_LOCALE);

  React.useEffect(() => {
    let initial = DEFAULT_LOCALE;
    try {
      initial = resolveInitialLocale(
        window.localStorage.getItem(LOCALE_STORAGE_KEY),
        navigator.languages?.length ? navigator.languages : [navigator.language]
      );
    } catch {
      // Keep the server locale when browser preferences are unavailable.
    }
    document.documentElement.dataset.locale = initial;
    document.documentElement.lang = initial;
    React.startTransition(() => setLocaleState(initial));
  }, []);

  const setLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors inside sandboxed iframes or restricted contexts
    }
    document.documentElement.dataset.locale = next;
    document.documentElement.lang = next;
  }, []);

  const value = React.useMemo<LocaleContextValue>(
    () => ({
      locale,
      messages: getMessages(locale),
      setLocale,
    }),
    [locale, setLocale]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = React.useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider.");
  }

  const hydrated = React.useSyncExternalStore(
    subscribeHydration,
    getHydrationSnapshot,
    getServerHydrationSnapshot
  );

  // Streamed boundaries may hydrate after the provider reads localStorage.
  // Hold their first text render to the server locale until that boundary has
  // hydrated, then expose the saved locale.
  if (!hydrated) {
    return {
      ...ctx,
      locale: DEFAULT_LOCALE,
      messages: getMessages(DEFAULT_LOCALE),
    };
  }

  return ctx;
}

export function useHydratedLocale(): LocaleContextValue {
  return useLocale();
}
