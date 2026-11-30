"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  FolderGit2,
  Globe,
  Home,
  Link2,
  Monitor,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  Terminal,
  User,
} from "lucide-react";
import { VisuallyHidden } from "radix-ui";
import { TerminalSheet } from "@/components/chrome/terminal-sheet";
import { useTheme } from "@/components/providers/theme-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ChromeData } from "@/lib/chrome-data";
import { ACCENT_OPTIONS, type AccentId, type ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/utils";

type PaletteGroup =
  | "PAGES"
  | "PROJECTS"
  | "APPEARANCE"
  | "ACTIONS"
  | "PROFILES";

type PaletteAction =
  | { type: "navigate"; href: string }
  | { type: "external"; url: string }
  | { type: "theme"; mode: ThemeMode }
  | { type: "accent"; accent: AccentId }
  | { type: "terminal" }
  | { type: "copy-email" };

interface PaletteItem {
  id: string;
  group: PaletteGroup;
  title: string;
  subtitle: string;
  keywords: string;
  badge?: string;
  swatch?: string;
  Icon: typeof Home;
  action: PaletteAction;
}

interface CommandPaletteProps {
  data: ChromeData;
  open: boolean;
  mode: "search" | "terminal";
  onOpenChange: (open: boolean) => void;
  onModeChange: (mode: "search" | "terminal") => void;
}

function scoreFuzzyMatch(query: string, item: PaletteItem): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const haystack =
    `${item.title} ${item.subtitle} ${item.keywords} ${item.group}`.toLowerCase();

  if (item.title.toLowerCase().startsWith(q)) return 100;
  if (haystack.includes(q)) return 75;

  let qIdx = 0;
  for (let i = 0; i < haystack.length && qIdx < q.length; i++) {
    if (haystack[i] === q[qIdx]) {
      qIdx += 1;
    }
  }
  return qIdx === q.length ? 40 : 0;
}

const GROUP_ORDER: readonly PaletteGroup[] = [
  "PAGES",
  "PROJECTS",
  "APPEARANCE",
  "ACTIONS",
  "PROFILES",
];

function CommandSearchBody({
  data,
  copiedEmail,
  onExecute,
}: {
  data: ChromeData;
  copiedEmail: boolean;
  onExecute: (action: PaletteAction) => void;
}) {
  const { themeMode, accent } = useTheme();
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  React.useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const items = React.useMemo<PaletteItem[]>(() => {
    const pageItems: PaletteItem[] = [
      {
        id: "page-home",
        group: "PAGES",
        title: "Home",
        subtitle: "/",
        keywords: "index overview bento hero stack",
        Icon: Home,
        action: { type: "navigate", href: "/" },
      },
      {
        id: "page-work",
        group: "PAGES",
        title: "Work",
        subtitle: "/work",
        keywords: "projects portfolio case studies",
        Icon: FolderGit2,
        action: { type: "navigate", href: "/work" },
      },
      {
        id: "page-story",
        group: "PAGES",
        title: "Story",
        subtitle: "/story",
        keywords: "about biography philosophy chapters",
        Icon: User,
        action: { type: "navigate", href: "/story" },
      },
      {
        id: "page-resume",
        group: "PAGES",
        title: "Résumé",
        subtitle: "/resume",
        keywords: "cv experience skills print pdf",
        Icon: FileText,
        action: { type: "navigate", href: "/resume" },
      },
      {
        id: "page-links",
        group: "PAGES",
        title: "Links",
        subtitle: "/links",
        keywords: "social bio github linkedin facebook",
        Icon: Link2,
        action: { type: "navigate", href: "/links" },
      },
      {
        id: "page-now",
        group: "PAGES",
        title: "Now",
        subtitle: "/now",
        keywords: "current focus building exploring growing",
        Icon: Sparkles,
        action: { type: "navigate", href: "/now" },
      },
    ];

    const projectItems: PaletteItem[] = data.projects.map((project) => ({
      id: `project-${project.slug}`,
      group: "PROJECTS",
      title: project.title,
      subtitle: `/work/${project.slug}`,
      keywords: `${project.category} ${project.tagline} ${project.statusLabel}`,
      badge: project.statusLabel,
      Icon: FolderGit2,
      action: { type: "navigate", href: `/work/${project.slug}` },
    }));

    const appearanceItems: PaletteItem[] = [
      {
        id: "theme-light",
        group: "APPEARANCE",
        title: "Theme: Light",
        subtitle: "Switch surface palette to crisp white",
        keywords: "appearance mode light",
        badge: themeMode === "light" ? "Active" : undefined,
        Icon: Sun,
        action: { type: "theme", mode: "light" },
      },
      {
        id: "theme-dark",
        group: "APPEARANCE",
        title: "Theme: Dark",
        subtitle: "Switch surface palette to obsidian dark",
        keywords: "appearance mode dark",
        badge: themeMode === "dark" ? "Active" : undefined,
        Icon: Moon,
        action: { type: "theme", mode: "dark" },
      },
      {
        id: "theme-auto",
        group: "APPEARANCE",
        title: "Theme: Auto",
        subtitle: "Follow operating system preference",
        keywords: "appearance mode system auto",
        badge: themeMode === "auto" ? "Active" : undefined,
        Icon: Monitor,
        action: { type: "theme", mode: "auto" },
      },
      ...ACCENT_OPTIONS.map((option) => ({
        id: `accent-${option.id}`,
        group: "APPEARANCE" as const,
        title: `Accent: ${option.label}`,
        subtitle: option.swatch,
        keywords: `color accent ${option.id} ${option.label}`,
        badge: accent === option.id ? "Active" : undefined,
        swatch: option.swatch,
        Icon: Palette,
        action: { type: "accent" as const, accent: option.id },
      })),
    ];

    const actionItems: PaletteItem[] = [
      {
        id: "action-terminal",
        group: "ACTIONS",
        title: "Open terminal",
        subtitle: "Launch interactive portfolio shell (shortcut /)",
        keywords: "cli shell terminal commands help whoami",
        badge: ">_",
        Icon: Terminal,
        action: { type: "terminal" },
      },
      {
        id: "action-copy-email",
        group: "ACTIONS",
        title: copiedEmail ? "Copied email to clipboard" : "Copy email",
        subtitle: data.contact.email,
        keywords: "email contact mail clipboard copy",
        badge: copiedEmail ? "Copied" : "Copy",
        Icon: copiedEmail ? Check : Copy,
        action: { type: "copy-email" },
      },
    ];

    const profileItems: PaletteItem[] = data.profileLinks
      .filter((link) => !link.url.startsWith("mailto:"))
      .map((link) => ({
        id: `profile-${link.label.toLowerCase().replace(/\s+/g, "-")}`,
        group: "PROFILES",
        title: link.label,
        subtitle: link.handle,
        keywords: `${link.description} ${link.url} ${link.category}`,
        Icon: Globe,
        action: { type: "external", url: link.url },
      }));

    return [
      ...pageItems,
      ...projectItems,
      ...appearanceItems,
      ...actionItems,
      ...profileItems,
    ];
  }, [data.projects, data.contact.email, data.profileLinks, themeMode, accent, copiedEmail]);

  const filteredItems = React.useMemo(() => {
    const scored = items
      .map((item) => ({ item, score: scoreFuzzyMatch(query, item) }))
      .filter((entry) => entry.score > 0);

    if (query.trim()) {
      scored.sort((a, b) => b.score - a.score);
    }
    return scored.map((entry) => entry.item);
  }, [items, query]);

  const groupedItems = React.useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      items: filteredItems.filter((item) => item.group === group),
    })).filter((section) => section.items.length > 0);
  }, [filteredItems]);

  const flatVisibleItems = React.useMemo(
    () => groupedItems.flatMap((section) => section.items),
    [groupedItems]
  );

  const clampedSelectedIndex =
    flatVisibleItems.length === 0
      ? -1
      : Math.min(selectedIndex, flatVisibleItems.length - 1);

  React.useEffect(() => {
    if (clampedSelectedIndex >= 0) {
      itemRefs.current[clampedSelectedIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [clampedSelectedIndex]);

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (flatVisibleItems.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % flatVisibleItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + flatVisibleItems.length) % flatVisibleItems.length
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const chosen = flatVisibleItems[clampedSelectedIndex];
      if (chosen) {
        onExecute(chosen.action);
      }
    }
  }

  let runningIndex = -1;

  return (
    <>
      <div className="border-b border-border-subtle px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <Search className="size-4 shrink-0 text-text-muted" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search pages, projects, themes, or actions..."
            aria-label="Command palette search"
            className="h-7 w-full bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
          />
        </div>
      </div>

      <div className="max-h-[360px] overflow-y-auto p-2">
        {groupedItems.length === 0 ? (
          <div className="py-10 text-center text-xs text-text-muted">
            No matching pages, projects, or commands for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          groupedItems.map((section) => (
            <div key={section.group} className="mb-2 last:mb-0">
              <div className="px-2.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.14em] text-text-muted uppercase">
                {section.group}
              </div>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  runningIndex += 1;
                  const currentIdx = runningIndex;
                  const isSelected = currentIdx === clampedSelectedIndex;
                  const Icon = item.Icon;

                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        itemRefs.current[currentIdx] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(currentIdx)}
                      onClick={() => onExecute(item.action)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-sm px-2.5 py-2 text-left transition-colors focus:outline-none",
                        isSelected
                          ? "bg-surface-hover text-text-primary"
                          : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {item.swatch ? (
                          <span
                            aria-hidden="true"
                            className="size-3.5 shrink-0 rounded-xs border border-black/15"
                            style={{ backgroundColor: item.swatch }}
                          />
                        ) : (
                          <Icon
                            className={cn(
                              "size-4 shrink-0",
                              isSelected ? "text-accent" : "text-text-muted"
                            )}
                          />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-text-primary">
                            {item.title}
                          </div>
                          <div className="truncate font-mono text-[11px] text-text-muted">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {item.badge && (
                          <span className="rounded-sm border border-border-subtle bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-text-secondary">
                            {item.badge}
                          </span>
                        )}
                        {item.group === "PROFILES" && (
                          <ArrowUpRight className="size-3.5 text-text-muted" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

export function CommandPalette({
  data,
  open,
  mode,
  onOpenChange,
  onModeChange,
}: CommandPaletteProps) {
  const router = useRouter();
  const { setThemeMode, setAccent } = useTheme();
  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(data.contact.email);
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedEmail(false);
      }, 2200);
    } catch {
      // Clipboard API may require user gesture focus
    }
  }

  function handleExecute(action: PaletteAction) {
    switch (action.type) {
      case "navigate": {
        onOpenChange(false);
        router.push(action.href);
        break;
      }
      case "external": {
        onOpenChange(false);
        window.open(action.url, "_blank", "noopener,noreferrer");
        break;
      }
      case "theme": {
        setThemeMode(action.mode);
        break;
      }
      case "accent": {
        setAccent(action.accent);
        break;
      }
      case "terminal": {
        onModeChange("terminal");
        break;
      }
      case "copy-email": {
        void handleCopyEmail();
        break;
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-full max-w-[calc(100%-1.5rem)] gap-0 overflow-hidden rounded-sm border border-border-strong bg-surface p-0 shadow-card sm:max-w-[580px]"
      >
        <VisuallyHidden.Root>
          <DialogTitle>Command Palette and Terminal</DialogTitle>
          <DialogDescription>
            Search pages, verified projects, appearance settings, actions, and
            external profiles, or run commands in the integrated terminal.
          </DialogDescription>
        </VisuallyHidden.Root>

        {/* Mode Bar */}
        <div className="flex items-center justify-between gap-2.5 border-b border-border-subtle bg-subtle px-3.5 py-2">
          <div className="flex items-center gap-2 font-mono text-[11px] text-text-secondary">
            {mode === "terminal" ? (
              <>
                <Terminal className="size-3.5 text-accent" />
                <span>Interactive Portfolio Terminal</span>
              </>
            ) : (
              <>
                <Search className="size-3.5 text-accent" />
                <span>Command Palette</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onModeChange(mode === "terminal" ? "search" : "terminal")
              }
              className={cn(
                "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-sm border px-2 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                mode === "terminal"
                  ? "border-accent bg-accent-soft text-text-primary"
                  : "border-border-subtle bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary"
              )}
            >
              <span>{mode === "terminal" ? "← Search" : ">_ Terminal"}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close command palette"
              className="hidden h-7 shrink-0 items-center rounded-sm border border-border-subtle bg-surface px-2 font-mono text-[10px] text-text-muted transition-colors hover:text-text-primary sm:inline-flex"
            >
              Esc
            </button>
          </div>
        </div>

        {/* Body */}
        {open &&
          (mode === "terminal" ? (
            <TerminalSheet
              data={data}
              onClose={() => onOpenChange(false)}
              onSwitchToSearch={() => onModeChange("search")}
            />
          ) : (
            <CommandSearchBody
              data={data}
              copiedEmail={copiedEmail}
              onExecute={handleExecute}
            />
          ))}

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-border-subtle bg-subtle px-3.5 py-2 font-mono text-[11px] text-text-muted">
          <div className="flex flex-wrap items-center gap-3">
            {mode === "search" ? (
              <>
                <span>↑↓ navigate</span>
                <span>↵ select</span>
                <span>/ terminal</span>
              </>
            ) : (
              <>
                <span>↑↓ history</span>
                <span>↵ execute</span>
                <span>clear · exit</span>
              </>
            )}
          </div>
          {copiedEmail && (
            <span className="text-accent">Copied {data.contact.email}</span>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
