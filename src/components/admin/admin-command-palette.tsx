"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Monitor,
  Moon,
  Palette,
  Save,
  Search,
  Sun,
  UploadCloud,
} from "lucide-react";
import { VisuallyHidden } from "radix-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { useLocale } from "@/components/providers/locale-provider";
import { useTheme } from "@/components/providers/theme-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ADMIN_FLAT_NAV_ITEMS } from "@/lib/admin-navigation";
import { ACCENT_OPTIONS, type AccentId, type ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/utils";

type QuickAction =
  | { type: "route"; href: string }
  | { type: "live" }
  | { type: "save" }
  | { type: "publish" }
  | { type: "theme"; mode: ThemeMode }
  | { type: "accent"; accent: AccentId };

interface QuickEntry {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  badge?: string;
  swatch?: string;
  action: QuickAction;
}

export function AdminCommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { canSave, isDirty, triggerSave, publishLive } = useAdminWorkspace();
  const { messages } = useLocale();
  const text = messages.admin.commandPalette;
  const { themeMode, setThemeMode, accent, setAccent } = useTheme();
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  function handleDialogOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
    onOpenChange(nextOpen);
  }

  const entries = React.useMemo<QuickEntry[]>(() => {
    const workspaceEntries: QuickEntry[] = ADMIN_FLAT_NAV_ITEMS.map((item) => ({
      id: `ws-${item.href}`,
      group: text.workspaces,
      title: messages.admin.nav[item.navKey],
      subtitle: item.href,
      badge: item.href,
      action: { type: "route", href: item.href },
    }));

    const actionEntries: QuickEntry[] = [
      ...(canSave && isDirty
        ? [
            {
              id: "act-save",
              group: text.actions,
              title: text.saveTitle,
              subtitle: text.saveDescription,
              badge: text.saveBadge,
              action: { type: "save" } as const,
            },
          ]
        : []),
      {
        id: "act-publish",
        group: text.actions,
        title: text.publishTitle,
        subtitle: text.publishDescription,
        badge: text.publishBadge,
        action: { type: "publish" },
      },
      {
        id: "act-live",
        group: text.actions,
        title: text.portfolioTitle,
        subtitle: text.portfolioDescription,
        badge: "/",
        action: { type: "live" },
      },
    ];

    const appearanceEntries: QuickEntry[] = [
      {
        id: "theme-dark",
        group: text.appearance,
        title: text.themeDark,
        subtitle: text.appearanceDescription,
        badge: themeMode === "dark" ? text.active : undefined,
        action: { type: "theme", mode: "dark" },
      },
      {
        id: "theme-light",
        group: text.appearance,
        title: text.themeLight,
        subtitle: text.lightDescription,
        badge: themeMode === "light" ? text.active : undefined,
        action: { type: "theme", mode: "light" },
      },
      {
        id: "theme-auto",
        group: text.appearance,
        title: text.themeAuto,
        subtitle: text.autoDescription,
        badge: themeMode === "auto" ? text.active : undefined,
        action: { type: "theme", mode: "auto" },
      },
      ...ACCENT_OPTIONS.map((opt) => ({
        id: `acc-${opt.id}`,
        group: text.appearance,
        title: `${text.accentPrefix} ${opt.label}`,
        subtitle: opt.swatch,
        badge: accent === opt.id ? text.active : undefined,
        swatch: opt.swatch,
        action: { type: "accent", accent: opt.id } as const,
      })),
    ];

    return [...workspaceEntries, ...actionEntries, ...appearanceEntries];
  }, [accent, canSave, isDirty, messages, text, themeMode]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) =>
      `${entry.title} ${entry.subtitle} ${entry.group} ${entry.badge ?? ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [entries, query]);

  const activeIdx =
    filtered.length === 0 ? -1 : Math.min(selectedIndex, filtered.length - 1);

  async function executeEntry(action: QuickAction) {
    handleDialogOpenChange(false);
    switch (action.type) {
      case "route":
        router.push(action.href);
        break;
      case "live":
        window.open("/", "_blank", "noopener,noreferrer");
        break;
      case "save":
        await triggerSave();
        break;
      case "publish":
        await publishLive();
        break;
      case "theme":
        setThemeMode(action.mode);
        break;
      case "accent":
        setAccent(action.accent);
        break;
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (filtered.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + filtered.length) % filtered.length
      );
    } else if (event.key === "Enter" && activeIdx >= 0) {
      event.preventDefault();
      void executeEntry(filtered[activeIdx].action);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="cms-glass w-full max-w-[calc(100%-1.5rem)] gap-0 overflow-hidden rounded-sm border p-0 sm:max-w-[560px]"
      >
        <VisuallyHidden.Root>
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>{text.description}</DialogDescription>
        </VisuallyHidden.Root>

        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={text.placeholder}
            aria-label={text.searchLabel}
            className="h-10 min-h-10 w-full min-w-0 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none sm:h-8 sm:min-h-8 sm:text-sm"
          />
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              {text.noResults} &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((entry, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => void executeEntry(entry.action)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-sm px-3 py-2 text-left transition-colors focus:outline-none",
                      isSelected
                        ? "bg-[color-mix(in_srgb,var(--theme-accent)_12%,transparent)] text-foreground"
                        : "text-ink-soft hover:bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)] hover:text-foreground"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {entry.swatch ? (
                        <span
                          aria-hidden="true"
                          className="size-3 shrink-0 rounded-xs border border-white/20"
                          style={{ backgroundColor: entry.swatch }}
                        />
                      ) : entry.action.type === "publish" ? (
                        <UploadCloud className="size-3.5 shrink-0 text-primary-text" />
                      ) : entry.action.type === "save" ? (
                        <Save className="size-3.5 shrink-0 text-primary-text" />
                      ) : entry.action.type === "live" ? (
                        <ArrowUpRight className="size-3.5 shrink-0 text-primary-text" />
                      ) : entry.action.type === "theme" &&
                        entry.action.mode === "dark" ? (
                        <Moon className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : entry.action.type === "theme" &&
                        entry.action.mode === "light" ? (
                        <Sun className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : entry.action.type === "theme" ? (
                        <Monitor className="size-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <Palette className="size-3.5 shrink-0 text-muted-foreground" />
                      )}

                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-foreground">
                          {entry.title}
                        </div>
                        <div className="truncate font-mono text-[11px] text-muted-foreground">
                          {entry.subtitle}
                        </div>
                      </div>
                    </div>

                    {entry.badge && (
                      <span className="shrink-0 rounded-xs border border-line bg-(--cms-well) px-2 py-0.5 font-mono text-[10px] text-ink-soft">
                        {entry.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
