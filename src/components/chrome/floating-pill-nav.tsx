"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  LinksIcon,
  Monogram,
  NotesIcon,
  NowIcon,
  ResumeIcon,
  SearchIcon,
  StoryIcon,
  WorkIcon,
} from "@/components/chrome/chrome-icons";
import { useCommandShortcutLabel } from "@/components/chrome/shortcut-key";
import { ThemeAccentPopover } from "@/components/chrome/theme-accent-popover";
import { useLocale } from "@/components/providers/locale-provider";
import { Kbd } from "@/components/ui/portfolio-primitives";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

type DockKey = "home" | "work" | "story" | "resume" | "links" | "notes" | "now";

function dockKeyForPath(pathname: string): DockKey | null {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/work")) return "work";
  if (pathname.startsWith("/story")) return "story";
  if (pathname.startsWith("/resume")) return "resume";
  if (pathname.startsWith("/links")) return "links";
  if (pathname.startsWith("/notes")) return "notes";
  if (pathname.startsWith("/now")) return "now";
  return null;
}

interface FloatingPillNavProps {
  identity: SiteConfigPayload["identity"];
  onOpenCommandPalette: (mode?: "search" | "terminal") => void;
  paletteOpen?: boolean;
}

/**
 * Floating frosted-glass navigation matching the external design reference NavDock 1:1.
 * Desktop (`>=768px`): centered top floating pill with avatar halo, 4 links,
 * pointer specular light, scroll-condense reading progress line, Search Kbd, and ThemeAccentPopover.
 * Mobile (`<768px`): bottom thumb-reach glass dock with icon + label items.
 */
export function FloatingPillNav({
  identity,
  onOpenCommandPalette,
  paletteOpen = false,
}: FloatingPillNavProps) {
  const pathname = usePathname();
  const current = dockKeyForPath(pathname);
  const { messages } = useLocale();
  const shortcutLabel = useCommandShortcutLabel();
  const navRef = React.useRef<HTMLElement>(null);
  const [hovered, setHovered] = React.useState<{
    pathname: string;
    key: DockKey;
  } | null>(null);
  const indicatorKey =
    (hovered?.pathname === pathname ? hovered.key : null) ?? current;

  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let frame = 0;
    let lastY = window.scrollY;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (!nav.querySelector('[aria-expanded="true"]')) {
        nav.toggleAttribute("data-condensed", y > 12);
      }
      if (Math.abs(y - lastY) > 6) {
        nav.dataset.scrollDir = y > lastY && y > 120 ? "down" : "up";
        lastY = y;
      }
      const distance =
        document.documentElement.scrollHeight - window.innerHeight;
      nav.style.setProperty(
        "--dock-progress",
        String(distance > 0 ? Math.min(1, Math.max(0, y / distance)) : 0)
      );
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    frame = window.requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  React.useEffect(() => {
    const nav = navRef.current;
    if (nav) nav.dataset.scrollDir = "up";
  }, [pathname]);

  const indicator = (key: DockKey) =>
    indicatorKey === key ? (
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-1! max-sm:rounded-xs sm:rounded-xs",
          key === "home" && "sm:hidden",
          key === current
            ? "bg-[color-mix(in_srgb,var(--theme-surface-solid)_86%,transparent)] shadow-[0_1px_2px_var(--theme-shadow-soft),inset_0_1px_var(--theme-highlight),inset_0_0_0_0.5px_var(--theme-line-strong)] dark:bg-[color-mix(in_srgb,var(--theme-ink)_10%,transparent)]"
            : "bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)]"
        )}
      />
    ) : null;

  const linkClassName = (key: DockKey) =>
    cn(
      "pressable group/link relative flex min-h-9 min-w-0 items-center justify-center rounded-sm whitespace-nowrap text-ink-soft no-underline [overflow-wrap:normal] outline-hidden hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:text-foreground",
      "max-sm:min-h-11 max-sm:w-full max-sm:flex-col max-sm:gap-[3px] max-sm:rounded-xs max-sm:px-1",
      "sm:min-h-9 sm:shrink-0 sm:rounded-xs sm:px-2.5 sm:text-[13.5px] sm:font-medium sm:tracking-[-0.01em] lg:px-3",
      "sm:h-9 sm:w-auto sm:min-w-0",
      key === current && "max-sm:text-primary-text sm:text-foreground"
    );

  const hoverProps = (key: DockKey) => ({
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") setHovered({ pathname, key });
    },
    onFocus: () => setHovered({ pathname, key }),
  });

  const navItem = (key: DockKey, label: string, icon: React.ReactNode) => (
    <>
      {indicator(key)}
      <span
        className="relative z-[1] grid place-items-center sm:hidden"
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="relative z-[1] shrink-0 whitespace-nowrap text-[10.5px] leading-none font-medium tracking-[0.005em] transition-transform duration-200 ease-trace sm:text-[length:inherit] sm:leading-[inherit] sm:tracking-[inherit] pointer-fine:group-hover/link:-translate-y-px">
        {label}
      </span>
    </>
  );

  return (
    <header className="no-print">
      <nav
        ref={navRef}
        data-slot="nav-dock"
        aria-label="Primary"
        className={cn(
          "group/dock fixed left-1/2 z-(--z-dock) -translate-x-1/2",
          "max-sm:bottom-(--dock-inset-bottom) max-sm:w-[min(calc(100%-20px-env(safe-area-inset-left)-env(safe-area-inset-right)),440px)]",
          "sm:top-(--dock-inset-top) sm:w-[min(calc(100%-2*var(--page-gutter)),var(--page-max))]"
        )}
        onPointerLeave={() => {
          if (!navRef.current?.contains(document.activeElement)) {
            setHovered(null);
          }
        }}
        onBlurCapture={(event) => {
          if (!navRef.current?.contains(event.relatedTarget as Node | null)) {
            setHovered(null);
          }
        }}
      >
          <div
            data-material="glass"
            data-slot="dock-surface"
            onPointerMove={(event) => {
              if (event.pointerType !== "mouse") return;
              const rect = event.currentTarget.getBoundingClientRect();
              event.currentTarget.style.setProperty(
                "--dock-x",
                `${event.clientX - rect.left}px`
              );
            }}
            className={cn(
              "glass relative isolate flex items-center transition-colors duration-150",
              "max-sm:h-[54px] max-sm:gap-0.5 max-sm:rounded-sm max-sm:border max-sm:border-line-strong/85 max-sm:p-1 max-sm:shadow-[0_1px_2px_var(--theme-shadow-soft),0_12px_30px_var(--theme-shadow-strong),inset_0_1px_0_var(--theme-highlight)]",
              "max-sm:group-data-[scroll-dir=down]/dock:translate-y-1 max-sm:group-data-[scroll-dir=down]/dock:scale-[.97]",
              "sm:grid sm:h-(--dock-height) sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:justify-between sm:gap-3 sm:rounded-sm sm:border sm:border-line-strong/80 sm:px-3.5 sm:py-1 lg:gap-4 lg:px-5",
              "sm:shadow-[0_1px_2px_var(--theme-shadow-soft),0_12px_32px_var(--theme-shadow),inset_0_1px_0_var(--theme-highlight)]",
              "sm:group-data-[condensed]/dock:shadow-[0_1px_2px_var(--theme-shadow-soft),0_16px_40px_var(--theme-shadow-strong),inset_0_1px_0_var(--theme-highlight)]"
            )}
          >
            {/* Pointer specular light across top glass */}
            <span
              aria-hidden="true"
              data-slot="dock-light"
              className="pointer-events-none absolute inset-0 rounded-sm opacity-0 transition-opacity duration-300 ease-trace max-sm:hidden pointer-fine:group-hover/dock:opacity-100"
            />

            {/* Crisp 1px top specular architectural hairline (mobile + desktop) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--theme-highlight)_25%,var(--theme-highlight)_75%,transparent)] opacity-90"
            />

            {/* Scroll reading progress trace */}
            <span
              aria-hidden="true"
              data-slot="dock-progress"
              className="pointer-events-none absolute inset-x-4 bottom-px h-[3px] overflow-hidden rounded-xs opacity-0 transition-opacity duration-500 ease-trace group-data-[condensed]/dock:opacity-100 max-sm:inset-x-3 max-sm:top-px max-sm:bottom-auto max-sm:rounded-xs"
            >
              <span className="absolute inset-0 translate-x-[calc((var(--dock-progress,0)-1)*100%)] motion-reduce:origin-left motion-reduce:translate-x-0 motion-reduce:scale-x-(--dock-progress,0)">
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[linear-gradient(90deg,transparent,var(--theme-accent-line))] opacity-75" />
                <span className="absolute top-1/2 right-0 size-[5px] -translate-y-1/2 rounded-xs bg-primary-line shadow-[0_0_8px_var(--theme-accent-glow)] motion-reduce:hidden" />
              </span>
            </span>

            {/* Left: Edge-to-edge rounded-xs portrait + Brand name */}
            <Link
              href="/"
              aria-current={current === "home" ? "page" : undefined}
              className={cn(
                linkClassName("home"),
                "group/mark max-sm:w-auto max-sm:flex-1 sm:justify-self-start sm:gap-2.5 sm:px-1.5 sm:py-1"
              )}
              {...hoverProps("home")}
            >
              {indicator("home")}
              <span
                className="relative z-[1] grid place-items-center sm:hidden"
                aria-hidden="true"
              >
                <HomeIcon />
              </span>
              <span className="relative z-[1] max-sm:text-[10.5px] max-sm:leading-none max-sm:font-medium sm:sr-only">
                {messages.nav.home}
              </span>
              <span
                className="relative grid h-7 w-7 min-h-7 min-w-7 shrink-0 place-items-center overflow-hidden rounded-full max-sm:hidden"
                aria-hidden="true"
              >
                <Monogram
                  monogram={identity.monogram}
                  avatarUrl={identity.avatarUrl}
                  alt={identity.fullName}
                  showDot={false}
                  circular
                  className="size-7 rounded-full overflow-hidden transition-transform duration-300 ease-trace group-hover/mark:-translate-y-px"
                />
              </span>
              <span
                className={cn(
                  "relative z-[1] hidden shrink-0 whitespace-nowrap text-[14px] font-semibold tracking-[-0.015em] sm:inline",
                  current === "home" ? "text-foreground" : "text-foreground/90"
                )}
              >
                {identity.fullName}
              </span>
            </Link>

            {/* Center: 6 Public Routes on Desktop (4 preserved on mobile bottom dock) */}
            <ul className="m-0 flex min-w-0 flex-[4] list-none items-center gap-0.5 p-0 sm:flex-none sm:shrink-0 sm:justify-self-center sm:gap-0.5 lg:gap-1">
              <li className="min-w-0 flex-1 sm:flex-none sm:shrink-0">
                <Link
                  href="/work"
                  aria-current={current === "work" ? "page" : undefined}
                  className={linkClassName("work")}
                  {...hoverProps("work")}
                >
                  {navItem("work", messages.nav.work, <WorkIcon />)}
                </Link>
              </li>
              <li className="min-w-0 flex-1 sm:flex-none sm:shrink-0">
                <Link
                  href="/story"
                  aria-current={current === "story" ? "page" : undefined}
                  className={linkClassName("story")}
                  {...hoverProps("story")}
                >
                  {navItem("story", messages.nav.story, <StoryIcon />)}
                </Link>
              </li>
              <li className="min-w-0 flex-1 sm:flex-none sm:shrink-0">
                <Link
                  href="/resume"
                  aria-current={current === "resume" ? "page" : undefined}
                  className={linkClassName("resume")}
                  {...hoverProps("resume")}
                >
                  {navItem("resume", messages.nav.resume, <ResumeIcon />)}
                </Link>
              </li>
              <li className="min-w-0 flex-1 sm:flex-none sm:shrink-0">
                <Link
                  href="/links"
                  aria-current={current === "links" ? "page" : undefined}
                  className={linkClassName("links")}
                  {...hoverProps("links")}
                >
                  {navItem("links", messages.nav.links, <LinksIcon />)}
                </Link>
              </li>
              <li className="hidden min-w-0 sm:block sm:shrink-0">
                <Link
                  href="/notes"
                  aria-current={current === "notes" ? "page" : undefined}
                  className={linkClassName("notes")}
                  {...hoverProps("notes")}
                >
                  {navItem("notes", messages.nav.notes, <NotesIcon />)}
                </Link>
              </li>
              <li className="hidden min-w-0 sm:block sm:shrink-0">
                <Link
                  href="/now"
                  aria-current={current === "now" ? "page" : undefined}
                  className={linkClassName("now")}
                  {...hoverProps("now")}
                >
                  {navItem("now", messages.nav.now, <NowIcon />)}
                </Link>
              </li>
            </ul>

            {/* Right: Search Command Bar + Theme/Accent Toggle */}
            <div className="flex min-w-0 flex-1 items-center sm:flex-none sm:justify-self-end sm:gap-1.5">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={paletteOpen}
                aria-keyshortcuts="Meta+K Control+K /"
                onClick={() => onOpenCommandPalette("search")}
                className={cn(
                  "pressable relative inline-flex min-h-9 min-w-0 shrink-0 items-center justify-center whitespace-nowrap border-0 bg-transparent text-ink-soft outline-hidden hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  "max-sm:min-h-11 max-sm:flex-1 max-sm:flex-col max-sm:gap-[3px] max-sm:rounded-xs max-sm:px-1",
                  "sm:h-8 sm:min-h-8 sm:w-auto sm:min-w-0 sm:gap-2 sm:rounded-sm sm:border sm:border-line sm:bg-[color-mix(in_srgb,var(--theme-ink)_4%,transparent)] sm:px-2.5 sm:hover:border-line-strong sm:hover:bg-[color-mix(in_srgb,var(--theme-ink)_7%,transparent)]"
                )}
              >
                <SearchIcon className="size-4 shrink-0" />
                <span className="text-[10.5px] leading-none font-medium sm:hidden">
                  {messages.footer.searchTrigger}
                </span>
                <span className="hidden text-[13px] text-muted-foreground lg:inline">
                  {messages.nav.searchPlaceholder}
                </span>
                <Kbd
                  className="max-sm:hidden inline-flex w-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-xs px-1.5"
                  aria-hidden="true"
                >
                  {shortcutLabel}
                </Kbd>
                <span className="sr-only"> open command palette</span>
              </button>

              <ThemeAccentPopover className="max-sm:hidden sm:h-8 sm:w-8 sm:min-h-8 sm:min-w-8 sm:shrink-0" />
            </div>
          </div>
      </nav>
    </header>
  );
}
