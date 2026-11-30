"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { Menu, Search, Terminal, X } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useCommandShortcutLabel } from "@/components/chrome/shortcut-key";
import { ThemeAccentPopover } from "@/components/chrome/theme-accent-popover";
import type { SiteConfigPayload } from "@/lib/validations";
import { SPRING_PHYSICS } from "@/lib/motion";
import { cn } from "@/lib/utils";

const PRIMARY_NAV_ITEMS = [
  { label: "Work", href: "/work" },
  { label: "Story", href: "/story" },
  { label: "Résumé", href: "/resume" },
  { label: "Links", href: "/links" },
] as const;

interface FloatingPillNavProps {
  identity: SiteConfigPayload["identity"];
  onOpenCommandPalette: (mode?: "search" | "terminal") => void;
}

export function FloatingPillNav({
  identity,
  onOpenCommandPalette,
}: FloatingPillNavProps) {
  const pathname = usePathname();
  const shortcutLabel = useCommandShortcutLabel();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-3 no-print">
      <nav
        aria-label="Primary site navigation"
        className="pointer-events-auto flex h-[46px] items-center gap-1.5 rounded-full border border-border-subtle bg-glass px-2 shadow-pill backdrop-blur-lg sm:gap-2 sm:px-2.5"
      >
        {/* Left: Circular Monogram / Optional R2 Avatar */}
        <Link
          href="/"
          className="relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-surface font-mono text-[11px] font-semibold tracking-tight text-text-primary transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {identity.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={identity.avatarUrl}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            <span>{identity.monogram}</span>
          )}
          <span className="sr-only"> — {identity.fullName} Home</span>
        </Link>

        {/* Center: Desktop Navigation Links with layoutId Active Pill */}
        <LayoutGroup id="floating-pill-nav">
          <div className="hidden items-center gap-0.5 px-1 sm:flex">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-3 py-1.5 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    isActive
                      ? "text-text-primary"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pill-nav-active"
                      transition={SPRING_PHYSICS}
                      className="absolute inset-0 -z-10 rounded-full border border-border-subtle bg-surface-hover"
                    />
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Compact Brand Label on Narrow Mobile Viewports */}
        <Link
          href="/"
          className="px-1.5 text-xs font-medium tracking-tight text-text-primary sm:hidden"
        >
          {identity.fullName}
        </Link>

        {/* Right: Search Trigger + Theme/Accent Trigger + Mobile Menu */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenCommandPalette("search")}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border-subtle bg-surface/80 px-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Search className="size-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Search</span>
            <kbd className="font-mono text-[10px] text-text-muted">
              {shortcutLabel}
            </kbd>
            <span className="sr-only"> Open command palette</span>
          </button>

          <ThemeAccentPopover />

          {/* Mobile Menu Drawer/Popover (< 640px) */}
          <PopoverPrimitive.Root
            open={mobileMenuOpen}
            onOpenChange={setMobileMenuOpen}
          >
            <PopoverPrimitive.Trigger asChild>
              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open navigation menu"}
                aria-expanded={mobileMenuOpen}
                className="inline-flex size-8 items-center justify-center rounded-full border border-border-subtle bg-surface/80 text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="size-3.5" />
                ) : (
                  <Menu className="size-3.5" />
                )}
              </button>
            </PopoverPrimitive.Trigger>

            <PopoverPrimitive.Portal>
              <PopoverPrimitive.Content
                align="end"
                sideOffset={12}
                className="z-50 w-[236px] rounded-sm border border-border-subtle bg-glass p-2 text-text-primary shadow-card backdrop-blur-xl outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 sm:hidden"
              >
                <div className="space-y-1">
                  <div className="px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                    Navigate
                  </div>
                  {PRIMARY_NAV_ITEMS.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-sm px-2.5 py-2 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-accent-soft text-text-primary"
                            : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                        )}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-accent"
                          />
                        )}
                      </Link>
                    );
                  })}
                  <Link
                    href="/now"
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-sm px-2.5 py-2 text-sm font-medium transition-colors",
                      pathname === "/now"
                        ? "bg-accent-soft text-text-primary"
                        : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                    )}
                  >
                    <span>Now</span>
                    <span className="font-mono text-[10px] text-text-muted">
                      /now
                    </span>
                  </Link>
                </div>

                <div className="mt-2 border-t border-border-subtle pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenCommandPalette("terminal");
                    }}
                    className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
                  >
                    <span className="flex items-center gap-2">
                      <Terminal className="size-3.5 text-accent" />
                      <span>Open Terminal</span>
                    </span>
                    <kbd className="font-mono text-[10px] text-text-muted">
                      /
                    </kbd>
                  </button>
                </div>
              </PopoverPrimitive.Content>
            </PopoverPrimitive.Portal>
          </PopoverPrimitive.Root>
        </div>
      </nav>
    </header>
  );
}
