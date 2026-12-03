"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive, VisuallyHidden } from "radix-ui";
import {
  CheckIcon,
  CopyIcon,
  ExternalIcon,
  HomeIcon,
  LinksIcon,
  MailIcon,
  NotesIcon,
  NowIcon,
  ProjectIcon,
  ResumeIcon,
  ReturnIcon,
  SearchIcon,
  StoryIcon,
  TerminalIcon,
  ThemeModeGlyph,
  WorkIcon,
} from "@/components/chrome/chrome-icons";
import {
  buildTerminalContext,
  completeTerminalInput,
  hasTerminalPrefix,
  matchTerminalCommand,
  normalizeTerminalInput,
  runTerminalCommand,
  scoreItem,
  TERMINAL_QUICK_COMMANDS,
  withCurrentClock,
  type TerminalLineKind,
} from "@/components/chrome/terminal-engine";
import { toggleXray } from "@/components/chrome/xray";
import {
  Kbd,
  useCopyToClipboard,
} from "@/components/ui/portfolio-primitives";
import { useLocale } from "@/components/providers/locale-provider";
import { useTheme } from "@/components/providers/theme-provider";
import type { ChromeData } from "@/lib/chrome-data";
import { pickLocalizedText } from "@/lib/i18n/localize";
import {
  ACCENT_OPTIONS,
  THEME_MODES,
  THEME_MODE_LABELS,
  type AccentId,
  type ThemeMode,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

type PaletteGroup =
  | "Terminal"
  | "Pages"
  | "Projects"
  | "Profiles"
  | "Appearance"
  | "Actions";

const GROUP_ORDER: readonly PaletteGroup[] = [
  "Terminal",
  "Pages",
  "Projects",
  "Profiles",
  "Appearance",
  "Actions",
];

const GROUP_KIND_LABEL: Record<Exclude<PaletteGroup, "Terminal">, string> = {
  Pages: "Page",
  Projects: "Project",
  Profiles: "Profile",
  Appearance: "Setting",
  Actions: "Action",
};

interface TerminalEntry {
  id: number;
  kind: TerminalLineKind | "cmd";
  text: string;
  description?: string;
}

let terminalEntryId = 0;
const makeEntry = (
  kind: TerminalEntry["kind"],
  text: string,
  description?: string
): TerminalEntry => ({
  id: (terminalEntryId += 1),
  kind,
  text,
  description,
});

type PaletteAction =
  | { type: "route"; href: string }
  | { type: "external"; href: string }
  | { type: "theme"; mode: ThemeMode }
  | { type: "accent"; accent: AccentId }
  | { type: "terminal" }
  | { type: "terminal-command" }
  | { type: "copy-email" };

interface PaletteItem {
  id: string;
  group: PaletteGroup;
  label: string;
  detail?: string;
  keywords?: string;
  icon: React.ReactNode;
  checked?: boolean;
  external?: boolean;
  stayOpen?: boolean;
  command?: boolean;
  action: PaletteAction;
}

function TerminalLineText({
  text,
  description,
}: {
  text: string;
  description?: string;
}) {
  if (!description) return <>{text}</>;
  return (
    <span className="grid grid-cols-[minmax(0,26ch)_minmax(0,1fr)] gap-x-4 max-[480px]:grid-cols-1">
      <span>{text}</span>
      <span className="max-[480px]:pl-[2ch] max-[480px]:text-muted-foreground">
        {description}
      </span>
    </span>
  );
}

function SelectionHighlight({
  targetId,
  resetKey,
}: {
  targetId: string | null;
  resetKey: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const lastResetKey = React.useRef(resetKey);

  React.useLayoutEffect(() => {
    const box = ref.current;
    const list = box?.parentElement;
    if (!box || !list) return;
    const place = (animate: boolean) => {
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) {
        box.style.opacity = "0";
        return;
      }
      box.toggleAttribute("data-instant", !animate);
      box.style.opacity = "1";
      box.style.translate = `0 ${target.offsetTop}px`;
      box.style.height = `${target.offsetHeight}px`;
    };
    const replaced = lastResetKey.current !== resetKey;
    lastResetKey.current = resetKey;
    place(!replaced && box.style.opacity === "1");

    let width = list.clientWidth;
    const observer = new ResizeObserver(() => {
      if (list.clientWidth === width) return;
      width = list.clientWidth;
      place(false);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [targetId, resetKey]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="palette-highlight"
      className="pointer-events-none absolute inset-x-2 top-0 rounded-xs bg-[color-mix(in_srgb,var(--theme-ink)_7%,transparent)] opacity-0 transition-[translate,height,opacity] duration-200 ease-trace data-instant:transition-none motion-reduce:transition-none"
    />
  );
}

function PaletteSection({
  group,
  items,
  activeId,
  optionPrefix,
  onHover,
  onRun,
}: {
  group: PaletteGroup | null;
  items: PaletteItem[];
  activeId: string | undefined;
  optionPrefix: string;
  onHover: (id: string) => void;
  onRun: (item: PaletteItem, origin?: Element | null) => void;
}) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const headingId = React.useId();
  const options = items.map((item) => {
    const active = item.id === activeId;
    const kindTag =
      group === null && !item.command && item.group !== "Terminal"
        ? messages.palette.kinds[item.group] ?? GROUP_KIND_LABEL[item.group]
        : null;
    return (
      <div
        key={item.id}
        id={`${optionPrefix}-${item.id}`}
        role="option"
        aria-selected={active}
        data-active={active || undefined}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse" && !active) onHover(item.id);
        }}
        onClick={(event) => onRun(item, event.currentTarget)}
        className="group/option @container relative flex min-h-12 cursor-default items-center gap-3 rounded-xs px-3 py-2 text-[15px] select-none"
      >
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-xs text-ink-soft transition-[background-color,color,box-shadow] duration-200 ease-trace",
            active
              ? "bg-surface-raised text-primary-text shadow-raised"
              : "bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)]"
          )}
          aria-hidden="true"
        >
          {item.icon}
        </span>
        <span className="grid min-w-0 flex-1">
          <span
            className={cn(
              "truncate font-medium tracking-[-0.01em]",
              item.command && "font-mono text-[14px] tracking-normal"
            )}
          >
            {item.command ? (
              <span aria-hidden="true" className="text-primary-text">
                ❯{" "}
              </span>
            ) : null}
            {item.label}
          </span>
          {item.detail ? (
            <span className="truncate text-[13px] text-muted-foreground">
              {item.detail}
            </span>
          ) : null}
        </span>
        {item.checked ? (
          <CheckIcon className="size-4 shrink-0 text-primary-text" />
        ) : null}
        {kindTag ? (
          <span
            aria-hidden="true"
            className="mono-label shrink-0 text-muted-foreground @max-[19.5rem]:hidden"
          >
            {kindTag}
          </span>
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "mono-label shrink-0 text-muted-foreground transition-opacity duration-150 max-md:hidden",
              active ? "opacity-100" : "opacity-0"
            )}
          >
            {item.command
              ? isBn
                ? "চালান ↵"
                : "Run ↵"
              : item.external
                ? isBn
                  ? "খুলুন ↗"
                  : "Open ↗"
                : item.stayOpen
                  ? isBn
                    ? "প্রয়োগ"
                    : "Apply"
                  : isBn
                    ? "যান"
                    : "Go"}
          </span>
        )}
      </div>
    );
  });

  if (!group) return <>{options}</>;
  const groupLabel = messages.palette.groups[group] ?? group;
  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className="pb-1.5 not-first:pt-1.5"
    >
      <div
        id={headingId}
        className="mono-label px-3 pt-2 pb-1.5 text-muted-foreground"
      >
        {groupLabel}
      </div>
      {options}
    </div>
  );
}

interface CommandPaletteProps {
  data: ChromeData;
  open: boolean;
  mode: "search" | "terminal";
  onOpenChange: (open: boolean) => void;
  onModeChange: (mode: "search" | "terminal") => void;
}

export function CommandPalette({
  data,
  open,
  mode,
  onOpenChange,
  onModeChange,
}: CommandPaletteProps) {
  const router = useRouter();
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const {
    themeMode,
    resolvedTheme,
    accent,
    transitioning,
    setThemeMode,
    setAccent,
  } = useTheme();
  const { status: copyStatus, copy } = useCopyToClipboard();

  const [query, setQuery] = React.useState("");
  const [selection, setSelection] = React.useState<{
    key: string;
    id: string | null;
  }>({ key: "", id: null });
  const [log, setLog] = React.useState<TerminalEntry[]>(() => [
    makeEntry("muted", messages.palette.terminalReady),
  ]);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const historyRef = React.useRef<string[]>([]);
  const historyCursorRef = React.useRef(-1);
  const navigateTimerRef = React.useRef<number | undefined>(undefined);
  const listboxId = React.useId();
  const optionPrefix = React.useId();
  const terminal = mode === "terminal";

  React.useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [open, mode]);

  React.useEffect(() => () => window.clearTimeout(navigateTimerRef.current), []);

  React.useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log, terminal]);

  const terminalContext = React.useMemo(
    () =>
      buildTerminalContext(
        data,
        {
          theme: themeMode,
          accent,
          accents: ACCENT_OPTIONS.map((o) => ({ id: o.id, label: o.label })),
        },
        locale
      ),
    [data, themeMode, accent, locale]
  );

  const enterTerminal = React.useCallback(
    (initial = "") => {
      onModeChange("terminal");
      setQuery(initial);
      historyCursorRef.current = -1;
      inputRef.current?.focus({ preventScroll: true });
    },
    [onModeChange]
  );

  const leaveTerminal = React.useCallback(() => {
    onModeChange("search");
    setQuery("");
    inputRef.current?.focus({ preventScroll: true });
  }, [onModeChange]);

  const executeTerminal = React.useCallback(
    (raw: string) => {
      const input = normalizeTerminalInput(raw);
      onModeChange("terminal");
      setQuery("");
      historyCursorRef.current = -1;
      if (!input) {
        setLog((curr) => [...curr, makeEntry("cmd", "")]);
        return;
      }
      historyRef.current = [
        input,
        ...historyRef.current.filter((i) => i !== input),
      ].slice(0, 30);

      const result = runTerminalCommand(
        input,
        withCurrentClock(terminalContext),
        locale
      );
      const printed = [
        makeEntry("cmd", input),
        ...result.lines.map((line) =>
          makeEntry(line.kind, line.text, line.description)
        ),
      ];

      if (result.effect?.type === "clear") {
        setLog([]);
        return;
      }
      setLog((curr) => [...curr, ...printed].slice(-120));

      const effect = result.effect;
      if (!effect) return;
      switch (effect.type) {
        case "exit":
          leaveTerminal();
          return;
        case "navigate": {
          window.clearTimeout(navigateTimerRef.current);
          const reduce = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;
          navigateTimerRef.current = window.setTimeout(
            () => {
              onOpenChange(false);
              router.push(effect.path);
            },
            reduce ? 0 : 420
          );
          return;
        }
        case "external":
          if (/^mailto:/iu.test(effect.href)) {
            window.location.href = effect.href;
          } else {
            window.open(effect.href, "_blank", "noopener,noreferrer");
          }
          return;
        case "theme":
          void setThemeMode(effect.mode, inputRef.current);
          return;
        case "accent":
          void setAccent(effect.id as AccentId, inputRef.current);
          return;
        case "copy":
          void copy(effect.text).then((ok) => {
            setLog((curr) => [
              ...curr,
              makeEntry(
                ok ? "accent" : "error",
                ok ? "Copied." : "Could not reach the clipboard."
              ),
            ]);
          });
          return;
        case "xray": {
          const on = toggleXray();
          setLog((curr) => [
            ...curr,
            makeEntry("accent", on ? "X-ray on." : "X-ray off."),
          ]);
          return;
        }
      }
    },
    [
      copy,
      leaveTerminal,
      locale,
      onModeChange,
      onOpenChange,
      router,
      setAccent,
      setThemeMode,
      terminalContext,
    ]
  );

  const items = React.useMemo<PaletteItem[]>(() => {
    const pages: PaletteItem[] = [
      {
        id: "page-home",
        group: "Pages",
        label: messages.nav.home,
        detail: isBn
          ? "সারসংক্ষেপ, ৬-স্তরের আর্কিটেকচার ও প্রধান কাজ"
          : "Overview, 6-layer stack & work",
        keywords: "start index overview home হোম",
        icon: <HomeIcon />,
        action: { type: "route", href: "/" },
      },
      {
        id: "page-work",
        group: "Pages",
        label: messages.nav.work,
        detail: isBn
          ? `যাচাইকৃত ${data.projects.length}টি প্রোডাক্ট কেস স্টাডি`
          : `${data.projects.length} verified case studies`,
        keywords: "projects case studies portfolio work প্রজেক্ট",
        icon: <WorkIcon />,
        action: { type: "route", href: "/work" },
      },
      {
        id: "page-story",
        group: "Pages",
        label: messages.nav.story,
        detail: isBn
          ? "ইঞ্জিনিয়ারিং গল্প ও শিক্ষাজীবন"
          : "Engineering narrative & craft",
        keywords: "about background narrative story পরিচয়",
        icon: <StoryIcon />,
        action: { type: "route", href: "/story" },
      },
      {
        id: "page-resume",
        group: "Pages",
        label: messages.nav.resume,
        detail: isBn
          ? "কারিকুলাম ভিটা ও এ৪ প্রিন্ট ভিউ"
          : "Curriculum vitae & A4 print view",
        keywords: "resume cv print pdf experience সিভি",
        icon: <ResumeIcon />,
        action: { type: "route", href: "/resume" },
      },
      {
        id: "page-links",
        group: "Pages",
        label: messages.nav.links,
        detail: isBn
          ? "যাচাইকৃত প্রোফাইল ও যোগাযোগ মাধ্যম"
          : "Verified public profiles & channels",
        keywords: "profiles social contact github linkedin লিংক",
        icon: <LinksIcon />,
        action: { type: "route", href: "/links" },
      },
      {
        id: "page-notes",
        group: "Pages",
        label: messages.nav.notes,
        detail: isBn
          ? "ইঞ্জিনিয়ারিং নোটস ও গবেষণা"
          : "Engineering notes & explorations",
        keywords: "field notes writing essays blog নোটস",
        icon: <NotesIcon />,
        action: { type: "route", href: "/notes" },
      },
      {
        id: "page-now",
        group: "Pages",
        label: messages.nav.now,
        detail: isBn
          ? "বর্তমানে নির্মাণ ও শেখার অগ্রাধিকার"
          : "Current building & learning focus",
        keywords: "now focus growing বর্তমান",
        icon: <NowIcon />,
        action: { type: "route", href: "/now" },
      },
    ];

    const publishedNotes: PaletteItem[] = data.fieldNotes.map((note) => ({
      id: `page-note-${note.slug}`,
      group: "Pages",
      label: isBn && note.titleBn ? note.titleBn : note.title,
      detail: isBn && note.summaryBn ? note.summaryBn : note.summary,
      keywords: `field note notes writing ${note.tags.join(" ")} ${note.title} ${note.titleBn ?? ""}`,
      icon: <NotesIcon />,
      action: { type: "route", href: `/notes/${note.slug}` },
    }));

    const projects: PaletteItem[] = data.projects.map((p) => ({
      id: `project-${p.slug}`,
      group: "Projects",
      label: pickLocalizedText(locale, p.title, p.titleBn),
      detail: pickLocalizedText(locale, p.tagline, p.taglineBn),
      keywords: `${p.slug} ${p.title} ${p.category} ${p.statusLabel}`,
      icon: <ProjectIcon />,
      action: { type: "route", href: `/work/${p.slug}` },
    }));

    const profiles: PaletteItem[] = data.profileLinks.map((link, idx) => {
      const mail = /^mailto:/iu.test(link.url);
      return {
        id: `link-${idx}`,
        group: "Profiles",
        label: pickLocalizedText(locale, link.label, link.labelBn),
        detail:
          link.handle ||
          pickLocalizedText(locale, link.description, link.descriptionBn),
        keywords: `${link.label} ${link.category} ${link.description}`,
        icon: mail ? <MailIcon /> : <ExternalIcon />,
        external: !mail,
        action: { type: "external", href: link.url },
      };
    });

    const themeModeLabelMap: Record<ThemeMode, string> = {
      light: messages.chrome.themeLight,
      dark: messages.chrome.themeDark,
      auto: messages.chrome.themeAuto,
    };

    const appearanceItems: PaletteItem[] = [
      ...THEME_MODES.map((m) => ({
        id: `theme-${m}`,
        group: "Appearance" as const,
        label: isBn
          ? m === "auto"
            ? "সিস্টেম থিম অনুসরণ করুন"
            : `${themeModeLabelMap[m]} থিম ব্যবহার করুন`
          : m === "auto"
            ? "Follow system theme"
            : `Use ${THEME_MODE_LABELS[m].toLowerCase()} theme`,
        keywords: `theme ${m} mode appearance dark light system`,
        icon: <ThemeModeGlyph mode={m} className="size-5" />,
        checked: themeMode === m,
        stayOpen: true,
        action: { type: "theme" as const, mode: m },
      })),
      ...ACCENT_OPTIONS.map((opt) => ({
        id: `accent-${opt.id}`,
        group: "Appearance" as const,
        label: isBn ? `${opt.label} অ্যাকসেন্ট` : `${opt.label} accent`,
        keywords: `accent ${opt.id} color highlight`,
        icon: (
          <span
            aria-hidden="true"
            className="m-[3px] size-3.5 rounded-xs shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]"
            style={{
              background:
                resolvedTheme === "dark" ? opt.darkSwatch : opt.swatch,
            }}
          />
        ),
        checked: accent === opt.id,
        stayOpen: true,
        action: { type: "accent" as const, accent: opt.id },
      })),
    ];

    const actions: PaletteItem[] = [
      {
        id: "action-terminal",
        group: "Actions",
        label: messages.palette.openTerminalLabel,
        detail: messages.palette.openTerminalDetail,
        keywords: "terminal shell cli command prompt",
        icon: <TerminalIcon />,
        stayOpen: true,
        action: { type: "terminal" },
      },
      {
        id: "action-copy-email",
        group: "Actions",
        label:
          copyStatus === "copied"
            ? messages.hero.copiedEmail
            : messages.palette.copyEmailLabel,
        detail: data.contact.email,
        keywords: "contact mail clipboard address",
        icon:
          copyStatus === "copied" ? (
            <CheckIcon className="text-success" />
          ) : (
            <CopyIcon />
          ),
        stayOpen: true,
        action: { type: "copy-email" },
      },
    ];

    return [...pages, ...publishedNotes, ...projects, ...profiles, ...appearanceItems, ...actions];
  }, [accent, copyStatus, data, isBn, locale, messages, resolvedTheme, themeMode]);

  const commandName = terminal ? null : matchTerminalCommand(query);

  const results = React.useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return items;
    return items
      .map((item, order) => ({
        item,
        order,
        score: scoreItem(
          trimmed,
          item.label,
          `${item.detail ?? ""} ${item.keywords ?? ""} ${item.group}`
        ),
      }))
      .filter(
        (c): c is { item: PaletteItem; order: number; score: number } =>
          c.score !== null
      )
      .sort((a, b) => b.score - a.score || a.order - b.order)
      .map((c) => c.item);
  }, [items, query]);

  const grouped = React.useMemo(() => {
    const runRow: PaletteItem[] = commandName
      ? [
          {
            id: "terminal-run",
            group: "Terminal",
            label: normalizeTerminalInput(query),
            detail: "Run in the terminal",
            icon: <ReturnIcon />,
            stayOpen: true,
            command: true,
            action: { type: "terminal-command" },
          },
        ]
      : [];

    if (query.trim()) {
      return [
        ...(runRow.length
          ? [{ group: "Terminal" as PaletteGroup | null, items: runRow }]
          : []),
        { group: null as PaletteGroup | null, items: results },
      ].filter((section) => section.items.length > 0);
    }

    return GROUP_ORDER.map((group) => ({
      group: group as PaletteGroup | null,
      items: results.filter((item) => item.group === group),
    })).filter((section) => section.items.length > 0);
  }, [commandName, query, results]);

  const flat = React.useMemo(
    () => grouped.flatMap((section) => section.items),
    [grouped]
  );

  const selectionKey = `${mode}:${query}`;
  const resolvedActiveId = selection.key === selectionKey ? selection.id : null;

  const listKey = React.useMemo(
    () =>
      `${mode}:${query}:${grouped.map((s) => `${s.group}=${s.items.map((i) => i.id).join(",")}`).join("|")}`,
    [grouped, mode, query]
  );

  const activeIndex = Math.max(
    0,
    flat.findIndex((item) => item.id === resolvedActiveId)
  );
  const activeItem = terminal ? undefined : flat[activeIndex];

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [query, mode]);

  React.useEffect(() => {
    if (!activeItem) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    document
      .getElementById(`${optionPrefix}-${activeItem.id}`)
      ?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [activeItem, optionPrefix]);

  const runItem = (item: PaletteItem, origin?: Element | null) => {
    const originEl =
      origin ?? document.getElementById(`${optionPrefix}-${item.id}`);
    switch (item.action.type) {
      case "terminal-command":
        executeTerminal(query);
        return;
      case "terminal":
        enterTerminal();
        return;
      case "route":
        router.push(item.action.href);
        onOpenChange(false);
        return;
      case "external":
        if (/^mailto:/iu.test(item.action.href)) {
          window.location.href = item.action.href;
        } else {
          window.open(item.action.href, "_blank", "noopener,noreferrer");
        }
        onOpenChange(false);
        return;
      case "theme":
        if (!transitioning) void setThemeMode(item.action.mode, originEl);
        return;
      case "accent":
        if (!transitioning) void setAccent(item.action.accent, originEl);
        return;
      case "copy-email":
        void copy(data.contact.email);
        return;
    }
  };

  const moveSelection = (index: number) => {
    if (!flat.length) return;
    const next = (index + flat.length) % flat.length;
    setSelection({ key: selectionKey, id: flat[next]?.id ?? null });
  };

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveSelection(activeIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveSelection(activeIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        moveSelection(0);
        break;
      case "End":
        event.preventDefault();
        moveSelection(flat.length - 1);
        break;
      case "Enter":
        if (activeItem) {
          event.preventDefault();
          runItem(activeItem);
        }
        break;
    }
  };

  const onTerminalKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "Enter":
        event.preventDefault();
        executeTerminal(query);
        break;
      case "ArrowUp":
      case "ArrowDown": {
        const list = historyRef.current;
        if (!list.length) return;
        event.preventDefault();
        const step = event.key === "ArrowUp" ? 1 : -1;
        historyCursorRef.current = Math.max(
          -1,
          Math.min(list.length - 1, historyCursorRef.current + step)
        );
        setQuery(
          historyCursorRef.current === -1
            ? ""
            : (list[historyCursorRef.current] ?? "")
        );
        break;
      }
      case "Tab": {
        if (!query.trim()) return;
        const completed = completeTerminalInput(query, terminalContext);
        if (completed) {
          event.preventDefault();
          setQuery(completed);
        }
        break;
      }
      case "Backspace":
        if (!query) {
          event.preventDefault();
          leaveTerminal();
        }
        break;
      case "l":
        if (event.ctrlKey) {
          event.preventDefault();
          setLog([]);
        }
        break;
    }
  };

  const handleInputChange = (value: string) => {
    if (!terminal && hasTerminalPrefix(value)) {
      enterTerminal(value.replace(/^\s*>\s?/u, ""));
      return;
    }
    historyCursorRef.current = -1;
    setQuery(value);
  };

  const trimmedQuery = query.trim();

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setQuery("");
          setSelection({ key: "", id: null });
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot="command-palette-backdrop"
          className="fixed inset-0 z-(--z-palette) bg-[rgb(0_0_0/0.2)] dark:bg-[rgb(0_0_0/0.5)]"
        />
        <DialogPrimitive.Content
          data-slot="command-palette"
          data-material="glass"
          data-mode={mode}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus({ preventScroll: true });
          }}
          onEscapeKeyDown={(event) => {
            if (query) {
              event.preventDefault();
              setQuery("");
            } else if (terminal) {
              event.preventDefault();
              leaveTerminal();
            }
          }}
          className={cn(
            "glass fixed z-(--z-palette) flex flex-col overflow-hidden bg-[color-mix(in_srgb,var(--theme-surface-solid)_86%,transparent)]! text-foreground outline-hidden",
            "inset-x-0 bottom-0 max-h-[min(86dvh,680px)] rounded-t-sm pb-[env(safe-area-inset-bottom)]",
            "md:inset-x-auto md:bottom-auto md:top-[max(12vh,88px)] md:left-[calc(50%-min(320px,50vw-16px))] md:max-h-[min(560px,76vh)] md:w-[min(640px,calc(100vw-32px))] md:rounded-sm md:pb-0"
          )}
        >
          <VisuallyHidden.Root>
            <DialogPrimitive.Title>
              {terminal ? "Terminal" : "Search the site"}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description>
              {terminal
                ? "Type a command and press Enter. Type help for available commands."
                : "Filter pages, projects, profiles, appearance settings, and actions, or type > for terminal mode."}
            </DialogPrimitive.Description>
          </VisuallyHidden.Root>

          {/* Mobile sheet drag handle */}
          <div
            className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-xs bg-line-strong md:hidden"
            aria-hidden="true"
          />

          {/* Input Row */}
          <div className="relative flex shrink-0 items-center gap-3 border-b border-line px-5 py-1">
            <span
              className="relative grid size-5 shrink-0 place-items-center"
              aria-hidden="true"
            >
              <SearchIcon
                className={cn(
                  "col-start-1 row-start-1 text-muted-foreground transition-[opacity,scale] duration-200 ease-trace",
                  terminal ? "scale-50 opacity-0" : "scale-100 opacity-100"
                )}
              />
              <span
                className={cn(
                  "col-start-1 row-start-1 font-mono text-[17px] leading-none text-primary-text transition-[opacity,scale] duration-200 ease-trace",
                  terminal ? "scale-100 opacity-100" : "scale-50 opacity-0"
                )}
              >
                ❯
              </span>
            </span>

            <input
              ref={inputRef}
              type="text"
              role={terminal ? undefined : "combobox"}
              aria-expanded={terminal ? undefined : true}
              aria-controls={terminal ? undefined : listboxId}
              aria-autocomplete={terminal ? undefined : "list"}
              aria-activedescendant={
                activeItem ? `${optionPrefix}-${activeItem.id}` : undefined
              }
              aria-label={
                terminal
                  ? "Terminal command"
                  : "Search pages, projects, profiles, and actions"
              }
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint={terminal ? "send" : "go"}
              placeholder={
                terminal ? "help" : messages.nav.searchPlaceholder
              }
              value={query}
              onChange={(event) => handleInputChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (terminal) onTerminalKeyDown(event);
                else onSearchKeyDown(event);
              }}
              className={cn(
                "h-14 min-w-0 flex-1 border-0 bg-transparent text-[17px] text-foreground outline-hidden placeholder:text-muted-foreground",
                terminal
                  ? "font-mono text-[16px] caret-[var(--theme-accent-line)] md:text-[15px]"
                  : "tracking-[-0.01em]"
              )}
            />

            {terminal ? (
              <button
                type="button"
                onClick={leaveTerminal}
                className="mono-label pressable shrink-0 rounded-xs bg-primary-soft px-2.5 py-1 text-primary-text outline-hidden focus-visible:outline-2 focus-visible:outline-ring"
              >
                ~/{data.identity.terminalHandle || "sifat"} ·{" "}
                {messages.nav.searchPlaceholder.replace("...", "")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => enterTerminal()}
                className="flex shrink-0 items-center gap-1.5 rounded-xs px-1.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground max-md:hidden"
              >
                <Kbd>&gt;</Kbd>
                <span>{messages.footer.terminalLabel}</span>
              </button>
            )}

            <DialogPrimitive.Close className="pressable -mr-2 inline-flex min-h-11 items-center rounded-sm px-3 text-[15px] font-medium text-primary-text outline-hidden focus-visible:outline-2 focus-visible:outline-ring md:hidden">
              {messages.palette.closeLabel}
            </DialogPrimitive.Close>
          </div>

          {terminal ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <div
                ref={logRef}
                role="log"
                aria-live="polite"
                aria-label="Terminal output"
                data-slot="palette-terminal"
                onClick={() => inputRef.current?.focus({ preventScroll: true })}
                className="h-[min(340px,48dvh)] min-h-0 overflow-y-auto overscroll-contain px-5 py-4 font-mono text-[13px] leading-[1.65]"
              >
                {log.map((line) =>
                  line.kind === "cmd" ? (
                    <p
                      key={line.id}
                      className="m-0 mt-2 text-foreground [overflow-wrap:anywhere] first:mt-0"
                    >
                      <span aria-hidden="true" className="text-primary-text">
                        ❯{" "}
                      </span>
                      <span className="sr-only">Command: </span>
                      <TerminalLineText
                        text={line.text}
                        description={line.description}
                      />
                    </p>
                  ) : (
                    <p
                      key={line.id}
                      className={cn(
                        "m-0 whitespace-pre-wrap [overflow-wrap:anywhere]",
                        line.kind === "out" && "text-ink-soft",
                        line.kind === "muted" && "text-muted-foreground",
                        line.kind === "error" && "text-destructive",
                        line.kind === "accent" && "text-primary-text"
                      )}
                    >
                      <TerminalLineText
                        text={line.text}
                        description={line.description}
                      />
                    </p>
                  )
                )}
              </div>

              <div className="flex shrink-0 flex-wrap gap-1.5 border-t border-line px-3 py-2.5">
                {TERMINAL_QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => {
                      executeTerminal(cmd);
                      inputRef.current?.focus({ preventScroll: true });
                    }}
                    className="pressable min-h-9 rounded-xs border-0 bg-transparent px-3 font-mono text-[12px] text-muted-foreground outline-hidden transition-[background-color,color,scale] duration-200 focus-visible:outline-2 focus-visible:outline-ring pointer-fine:hover:bg-[color-mix(in_srgb,var(--theme-ink)_6%,transparent)] pointer-fine:hover:text-foreground max-md:min-h-11"
                  >
                    <span className="sr-only">Run </span>
                    {cmd}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label="Results"
              tabIndex={-1}
              className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-2 p-2"
            >
              <SelectionHighlight
                targetId={activeItem ? `${optionPrefix}-${activeItem.id}` : null}
                resetKey={listKey}
              />
              {grouped.map((section) => (
                <PaletteSection
                  key={section.group ?? "results"}
                  group={section.group}
                  items={section.items}
                  activeId={activeItem?.id}
                  optionPrefix={optionPrefix}
                  onHover={(id) => setSelection({ key: selectionKey, id })}
                  onRun={runItem}
                />
              ))}
              {flat.length === 0 ? (
                <div className="grid justify-items-center gap-1.5 px-6 py-12 text-center">
                  <p className="m-0 text-[15px] font-medium">
                    {messages.palette.noMatches} &ldquo;{trimmedQuery}&rdquo;
                  </p>
                  <p className="m-0 text-sm text-muted-foreground">
                    {isBn
                      ? "সংক্ষিপ্ত শব্দে খুঁজুন, অথবা টার্মিনালের জন্য > লিখুন।"
                      : "Try a shorter search, or type > for the terminal."}
                  </p>
                </div>
              ) : null}
            </div>
          )}

          {/* Footer Hints */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line px-5 py-2.5 text-xs text-muted-foreground max-md:hidden">
            {terminal ? (
              <>
                <span className="flex items-center gap-1.5">
                  <Kbd>
                    <ReturnIcon className="size-3" />
                  </Kbd>
                  <span className="ml-1">{isBn ? "চালান" : "run"}</span>
                  <Kbd className="ml-2">↑</Kbd>
                  <span className="ml-1">{isBn ? "পূর্বের কমান্ড" : "history"}</span>
                  <Kbd className="ml-2">tab</Kbd>
                  <span className="ml-1">{isBn ? "পূর্ণ করুন" : "complete"}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Kbd>esc</Kbd>
                  <span className="ml-1">
                    {isBn ? "সার্চে ফিরুন" : "back to search"}
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-1.5">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  <span className="ml-1">{messages.palette.footerNavHint}</span>
                  <Kbd className="ml-2">
                    <ReturnIcon className="size-3" />
                  </Kbd>
                  <span className="ml-1">{messages.palette.footerOpenHint}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Kbd>esc</Kbd>
                  <span className="ml-1">{messages.palette.closeLabel}</span>
                </span>
              </>
            )}
          </div>

          <p role="status" aria-live="polite" className="sr-only">
            {!terminal && trimmedQuery
              ? flat.length === 1
                ? "1 result"
                : `${flat.length} results`
              : ""}
            {copyStatus === "copied" ? " Email copied. Talk soon." : ""}
          </p>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
