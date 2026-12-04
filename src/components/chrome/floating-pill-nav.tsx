"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ArrowUpRight, Mail, Menu, MessageCircle, X } from "lucide-react";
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
  const { locale, messages } = useLocale();
  const shortcutLabel = useCommandShortcutLabel();
  const navRef = React.useRef<HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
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
      "max-lg:min-h-11 max-lg:w-full max-lg:flex-col max-lg:gap-[3px] max-lg:rounded-xs max-lg:px-1",
      "lg:min-h-9 lg:shrink-0 lg:rounded-xs lg:px-2.5 lg:text-[13.5px] lg:font-medium lg:tracking-[-0.01em] lg:px-3",
      "lg:h-9 lg:w-auto lg:min-w-0",
      key === current && "max-lg:text-primary-text lg:text-foreground"
    );

  const hoverProps = (key: DockKey) => ({
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") setHovered({ pathname, key });
    },
    onFocus: () => setHovered({ pathname, key }),
  });

  const mobileRoutes = [
    { key: "work" as const, href: "/work", label: messages.nav.work, icon: <WorkIcon /> },
    { key: "story" as const, href: "/story", label: messages.nav.story, icon: <StoryIcon /> },
    { key: "resume" as const, href: "/resume", label: messages.nav.resume, icon: <ResumeIcon /> },
    { key: "links" as const, href: "/links", label: messages.nav.links, icon: <LinksIcon /> },
    { key: "notes" as const, href: "/notes", label: messages.nav.notes, icon: <NotesIcon /> },
    { key: "now" as const, href: "/now", label: messages.nav.now, icon: <NowIcon /> },
  ];

  const navItem = (key: DockKey, label: string, icon: React.ReactNode) => (
    <>
      {indicator(key)}
      <span
        className="relative z-[1] grid place-items-center lg:hidden"
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="relative z-[1] shrink-0 whitespace-nowrap text-[10.5px] leading-none font-medium tracking-[0.005em] transition-transform duration-200 ease-trace lg:text-[length:inherit] lg:leading-[inherit] lg:tracking-[inherit] pointer-fine:group-hover/link:-translate-y-px">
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
          "max-lg:bottom-(--dock-inset-bottom) max-lg:w-[min(calc(100%-20px-env(safe-area-inset-left)-env(safe-area-inset-right)),440px)]",
          "lg:top-(--dock-inset-top) lg:w-[min(calc(100%-2*var(--page-gutter)),var(--page-max))]"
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
              "max-lg:h-14 max-lg:gap-2 max-lg:rounded-sm max-lg:border max-lg:border-line-strong/85 max-lg:p-1 max-lg:shadow-[0_1px_2px_var(--theme-shadow-soft),0_12px_30px_var(--theme-shadow-strong),inset_0_1px_0_var(--theme-highlight)]",
              "max-lg:group-data-[scroll-dir=down]/dock:translate-y-1 max-lg:group-data-[scroll-dir=down]/dock:scale-[.97]",
              "lg:grid lg:h-(--dock-height) lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:justify-between lg:gap-3 lg:rounded-sm lg:border lg:border-line-strong/80 lg:px-3.5 lg:py-1 xl:gap-4 xl:px-5",
              "lg:shadow-[0_1px_2px_var(--theme-shadow-soft),0_12px_32px_var(--theme-shadow),inset_0_1px_0_var(--theme-highlight)]",
              "lg:group-data-[condensed]/dock:shadow-[0_1px_2px_var(--theme-shadow-soft),0_16px_40px_var(--theme-shadow-strong),inset_0_1px_0_var(--theme-highlight)]"
            )}
          >
            {/* Pointer specular light across top glass */}
            <span
              aria-hidden="true"
              data-slot="dock-light"
              className="pointer-events-none absolute inset-0 rounded-sm opacity-0 transition-opacity duration-300 ease-trace max-lg:hidden pointer-fine:group-hover/dock:opacity-100"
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
              className="pointer-events-none absolute inset-x-4 bottom-px h-[3px] overflow-hidden rounded-xs opacity-0 transition-opacity duration-500 ease-trace group-data-[condensed]/dock:opacity-100 max-lg:inset-x-3 max-lg:top-px max-lg:bottom-auto max-lg:rounded-xs"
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
                "group/mark max-lg:w-auto max-lg:flex-1 lg:justify-self-start lg:gap-2.5 lg:px-1.5 lg:py-1"
              )}
              {...hoverProps("home")}
            >
              {indicator("home")}
              <span
                className="relative z-[1] grid place-items-center lg:hidden"
                aria-hidden="true"
              >
                <HomeIcon />
              </span>
              <span className="relative z-[1] max-lg:text-[10.5px] max-lg:leading-none max-lg:font-medium lg:sr-only">
                {messages.nav.home}
              </span>
              <span
                className="relative hidden h-7 w-7 min-h-7 min-w-7 shrink-0 place-items-center overflow-hidden rounded-full lg:grid"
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
                  "relative z-[1] hidden shrink-0 whitespace-nowrap text-[14px] font-semibold tracking-[-0.015em] lg:inline",
                  current === "home" ? "text-foreground" : "text-foreground/90"
                )}
              >
                {identity.fullName}
              </span>
            </Link>

            {/* Center: 6 Public Routes on Desktop (4 preserved on mobile bottom dock) */}
            <ul className="m-0 hidden min-w-0 list-none items-center gap-0.5 p-0 lg:flex lg:flex-none lg:shrink-0 lg:justify-self-center lg:gap-0.5 xl:gap-1">
              <li className="min-w-0 flex-1 lg:flex-none lg:shrink-0">
                <Link
                  href="/work"
                  aria-current={current === "work" ? "page" : undefined}
                  className={linkClassName("work")}
                  {...hoverProps("work")}
                >
                  {navItem("work", messages.nav.work, <WorkIcon />)}
                </Link>
              </li>
              <li className="min-w-0 flex-1 lg:flex-none lg:shrink-0">
                <Link
                  href="/story"
                  aria-current={current === "story" ? "page" : undefined}
                  className={linkClassName("story")}
                  {...hoverProps("story")}
                >
                  {navItem("story", messages.nav.story, <StoryIcon />)}
                </Link>
              </li>
              <li className="min-w-0 flex-1 lg:flex-none lg:shrink-0">
                <Link
                  href="/resume"
                  aria-current={current === "resume" ? "page" : undefined}
                  className={linkClassName("resume")}
                  {...hoverProps("resume")}
                >
                  {navItem("resume", messages.nav.resume, <ResumeIcon />)}
                </Link>
              </li>
              <li className="min-w-0 flex-1 lg:flex-none lg:shrink-0">
                <Link
                  href="/links"
                  aria-current={current === "links" ? "page" : undefined}
                  className={linkClassName("links")}
                  {...hoverProps("links")}
                >
                  {navItem("links", messages.nav.links, <LinksIcon />)}
                </Link>
              </li>
              <li className="hidden min-w-0 lg:block lg:shrink-0">
                <Link
                  href="/notes"
                  aria-current={current === "notes" ? "page" : undefined}
                  className={linkClassName("notes")}
                  {...hoverProps("notes")}
                >
                  {navItem("notes", messages.nav.notes, <NotesIcon />)}
                </Link>
              </li>
              <li className="hidden min-w-0 lg:block lg:shrink-0">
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
            <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2 lg:ml-0 lg:flex-none lg:justify-self-end lg:gap-1.5">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={paletteOpen}
                aria-label={messages.nav.searchPlaceholder}
                aria-keyshortcuts="Meta+K Control+K /"
                onClick={() => onOpenCommandPalette("search")}
                className={cn(
                  "pressable relative inline-flex h-11 min-h-11 w-11 min-w-11 shrink-0 items-center justify-center whitespace-nowrap rounded-sm border border-line bg-transparent text-ink-soft outline-hidden hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  "lg:h-8 lg:min-h-8 lg:w-auto lg:min-w-0 lg:gap-2 lg:rounded-sm lg:border-line lg:bg-[color-mix(in_srgb,var(--theme-ink)_4%,transparent)] lg:px-2.5 lg:hover:border-line-strong lg:hover:bg-[color-mix(in_srgb,var(--theme-ink)_7%,transparent)]"
                )}
              >
                <SearchIcon className="size-4 shrink-0" />
                <span className="hidden text-[13px] text-muted-foreground lg:inline">
                  {messages.nav.searchPlaceholder}
                </span>
                <Kbd
                  className="hidden w-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-xs px-1.5 lg:inline-flex"
                  aria-hidden="true"
                >
                  {shortcutLabel}
                </Kbd>
              </button>

              <ThemeAccentPopover className="h-11 w-11 min-h-11 min-w-11 shrink-0 lg:h-8 lg:w-8 lg:min-h-8 lg:min-w-8" />

              <DialogPrimitive.Root
                open={mobileMenuOpen}
                onOpenChange={setMobileMenuOpen}
              >
                <DialogPrimitive.Trigger asChild>
                  <button
                    type="button"
                    aria-label={locale === "bn" ? "মেনু খুলুন" : "Open menu"}
                    className="pressable inline-flex h-11 min-h-11 w-11 min-w-11 shrink-0 items-center justify-center rounded-sm border border-line bg-transparent text-ink-soft outline-hidden transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
                  >
                    <Menu className="size-4" aria-hidden="true" />
                  </button>
                </DialogPrimitive.Trigger>
                <DialogPrimitive.Portal>
                  <DialogPrimitive.Overlay className="fixed inset-0 z-(--z-overlay) bg-black/35 backdrop-blur-[2px]" />
                  <DialogPrimitive.Content className="glass fixed inset-x-3 bottom-[calc(var(--dock-space-bottom)+8px)] z-(--z-palette) mx-auto flex max-h-[min(82dvh,680px)] w-[min(480px,calc(100vw-24px))] flex-col overflow-y-auto rounded-sm border border-line-strong bg-surface-solid p-4 pb-[calc(16px+env(safe-area-inset-bottom))] text-foreground shadow-raised outline-hidden">
                    <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
                      <div className="min-w-0">
                        <DialogPrimitive.Title className="m-0 text-[18px] font-semibold tracking-tight">
                          {locale === "bn" ? "নেভিগেশন" : "Navigate"}
                        </DialogPrimitive.Title>
                        <DialogPrimitive.Description className="mt-1 text-[13px] text-ink-soft">
                          {locale === "bn"
                            ? "একটি পৃষ্ঠা বা যোগাযোগের উপায় বেছে নিন।"
                            : "Choose a page or contact directly."}
                        </DialogPrimitive.Description>
                      </div>
                      <DialogPrimitive.Close asChild>
                        <button
                          type="button"
                          aria-label={locale === "bn" ? "মেনু বন্ধ করুন" : "Close menu"}
                          className="pressable inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-line bg-transparent text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          <X className="size-4" aria-hidden="true" />
                        </button>
                      </DialogPrimitive.Close>
                    </div>

                    <nav
                      aria-label={locale === "bn" ? "প্রধান পৃষ্ঠা" : "Main pages"}
                      className="mt-3 grid gap-1.5"
                    >
                      {mobileRoutes.map((route) => {
                        const active = current === route.key;
                        return (
                          <Link
                            key={route.key}
                            href={route.href}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                              "pressable flex min-h-11 items-center gap-3 rounded-sm border border-transparent px-3 text-[15px] font-medium text-ink-soft no-underline outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                              active
                                ? "border-primary/30 bg-accent-soft text-foreground"
                                : "hover:bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)] hover:text-foreground"
                            )}
                          >
                            <span className="grid size-8 shrink-0 place-items-center rounded-xs bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)] text-muted-foreground">
                              {route.icon}
                            </span>
                            <span className="min-w-0 flex-1 truncate">{route.label}</span>
                            {active ? (
                              <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                            ) : null}
                          </Link>
                        );
                      })}
                    </nav>

                    <div className="mt-auto grid grid-cols-1 gap-2 border-t border-line pt-4 sm:grid-cols-2">
                      <a
                        href="https://wa.me/8801571527837"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pressable flex min-h-11 items-center gap-2.5 rounded-sm border border-line bg-surface-raised px-3 text-[13px] font-medium text-foreground no-underline outline-hidden transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <MessageCircle className="size-4 shrink-0 text-primary-text" aria-hidden="true" />
                        <span>{locale === "bn" ? "WhatsApp-এ যোগাযোগ" : "Business WhatsApp"}</span>
                        <ArrowUpRight className="ml-auto size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </a>
                      <a
                        href="mailto:sahabulislamsifat@gmail.com"
                        className="pressable flex min-h-11 min-w-0 items-center gap-2.5 rounded-sm border border-line bg-surface-raised px-3 text-[13px] font-medium text-foreground no-underline outline-hidden transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <Mail className="size-4 shrink-0 text-primary-text" aria-hidden="true" />
                        <span className="min-w-0 truncate">sahabulislamsifat@gmail.com</span>
                      </a>
                    </div>
                  </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
              </DialogPrimitive.Root>
            </div>
          </div>
      </nav>
    </header>
  );
}
