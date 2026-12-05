'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { ArrowUpRight, Mail, Menu, MessageCircle, X } from 'lucide-react';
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
} from '@/components/chrome/chrome-icons';
import { ThemeAccentPopover } from '@/components/chrome/theme-accent-popover';
import { useLocale } from '@/components/providers/locale-provider';
import type { SiteConfigPayload } from '@/lib/validations';
import { cn } from '@/lib/utils';

type DockKey = 'home' | 'work' | 'story' | 'resume' | 'links' | 'notes' | 'now';

function dockKeyForPath(pathname: string): DockKey | null {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/work')) return 'work';
  if (pathname.startsWith('/story')) return 'story';
  if (pathname.startsWith('/resume')) return 'resume';
  if (pathname.startsWith('/links')) return 'links';
  if (pathname.startsWith('/notes')) return 'notes';
  if (pathname.startsWith('/now')) return 'now';
  return null;
}

interface FloatingPillNavProps {
  identity: SiteConfigPayload['identity'];
  onOpenCommandPalette: (mode?: 'search' | 'terminal') => void;
  paletteOpen?: boolean;
}

/**
 * Floating frosted-glass navigation matching the external design reference NavDock 1:1.
 * Desktop (`>=1024px`): centered top floating pill with avatar halo and route links,
 * pointer specular light, scroll reading progress line, Search shortcut, and ThemeAccentPopover.
 * Mobile (`<1024px`): compact top floating pill matching the desktop brand and controls.
 */
export function FloatingPillNav({
  identity,
  onOpenCommandPalette,
  paletteOpen = false,
}: FloatingPillNavProps) {
  const pathname = usePathname();
  const current = dockKeyForPath(pathname);
  const { locale, messages } = useLocale();
  const navRef = React.useRef<HTMLElement>(null);
  const progressRef = React.useRef<HTMLSpanElement>(null);
  const maxScrollRef = React.useRef(1);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [hovered, setHovered] = React.useState<{
    pathname: string;
    key: DockKey;
  } | null>(null);
  const indicatorKey = (hovered?.pathname === pathname ? hovered.key : null) ?? current;

  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let frame = 0;
    let measureFrame = 0;
    let resizeTimer = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScrollRef.current));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const measureMaxScroll = () => {
      measureFrame = 0;
      maxScrollRef.current = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      onScroll();
    };
    const scheduleMeasure = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!measureFrame) {
          measureFrame = window.requestAnimationFrame(measureMaxScroll);
        }
      }, 80);
    };
    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(document.body);
    maxScrollRef.current = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', scheduleMeasure);
      resizeObserver.disconnect();
      window.clearTimeout(resizeTimer);
      if (frame) window.cancelAnimationFrame(frame);
      if (measureFrame) window.cancelAnimationFrame(measureFrame);
    };
  }, [pathname]);

  React.useLayoutEffect(() => {
    const nav = navRef.current;
    const surface = nav?.querySelector<HTMLElement>('[data-slot="dock-surface"]');
    if (!nav || !surface) return;
    const root = document.documentElement;
    const measure = () => {
      const rect = surface.getBoundingClientRect();
      root.style.setProperty('--mobile-nav-bottom', `${rect.bottom}px`);
      root.style.setProperty('--mobile-nav-left', `${rect.left}px`);
      root.style.setProperty('--mobile-nav-right', `${window.innerWidth - rect.right}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(surface);
    window.addEventListener('resize', measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      root.style.removeProperty('--mobile-nav-bottom');
      root.style.removeProperty('--mobile-nav-left');
      root.style.removeProperty('--mobile-nav-right');
    };
  }, []);

  const indicator = (key: DockKey) =>
    indicatorKey === key ? (
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 -z-1! max-sm:rounded-xs sm:rounded-xs',
          key === 'home' && 'lg:hidden',
          key === current
            ? 'bg-[color-mix(in_srgb,var(--theme-surface-solid)_86%,transparent)] shadow-[0_1px_2px_var(--theme-shadow-soft),inset_0_1px_var(--theme-highlight),inset_0_0_0_0.5px_var(--theme-line-strong)] dark:bg-[color-mix(in_srgb,var(--theme-ink)_10%,transparent)]'
            : 'bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)]',
        )}
      />
    ) : null;

  const linkClassName = (key: DockKey) =>
    cn(
      'pressable group/link relative flex min-h-9 min-w-0 items-center justify-center rounded-xs whitespace-nowrap text-ink-soft no-underline [overflow-wrap:normal] outline-hidden hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:text-foreground',
      key === 'home'
        ? 'max-lg:min-h-14 max-lg:w-auto max-lg:flex-row max-lg:gap-2.5 max-lg:rounded-xs max-lg:bg-transparent! max-lg:px-1'
        : 'max-lg:min-h-11 max-lg:w-full max-lg:flex-col max-lg:gap-[3px] max-lg:rounded-xs max-lg:px-1',
      'lg:min-h-9 lg:shrink-0 lg:rounded-xs lg:px-2.5 lg:text-[13.5px] lg:font-medium lg:tracking-[-0.01em] lg:px-3',
      'lg:h-9 lg:w-auto lg:min-w-0',
      key === current && 'max-lg:text-primary-text lg:text-foreground',
    );

  const hoverProps = (key: DockKey) => ({
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered({ pathname, key });
    },
    onFocus: () => setHovered({ pathname, key }),
  });

  const mobileRoutes = [
    { key: 'home' as const, href: '/', label: messages.nav.home, icon: <HomeIcon /> },
    { key: 'work' as const, href: '/work', label: messages.nav.work, icon: <WorkIcon /> },
    { key: 'story' as const, href: '/story', label: messages.nav.story, icon: <StoryIcon /> },
    { key: 'resume' as const, href: '/resume', label: messages.nav.resume, icon: <ResumeIcon /> },
    { key: 'links' as const, href: '/links', label: messages.nav.links, icon: <LinksIcon /> },
    { key: 'notes' as const, href: '/notes', label: messages.nav.notes, icon: <NotesIcon /> },
    { key: 'now' as const, href: '/now', label: messages.nav.now, icon: <NowIcon /> },
  ];

  const navItem = (key: DockKey, label: string, icon: React.ReactNode) => (
    <>
      {indicator(key)}
      <span className="relative z-1 grid place-items-center lg:hidden" aria-hidden="true">
        {icon}
      </span>
      <span className="relative z-1 shrink-0 whitespace-nowrap text-[10.5px] leading-none font-medium tracking-[0.005em] transition-transform duration-200 ease-trace lg:text-[length:inherit] lg:leading-[inherit] lg:tracking-[inherit] pointer-fine:group-hover/link:-translate-y-px">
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
          'group/dock fixed left-1/2 z-(--z-dock) -translate-x-1/2',
          (mobileMenuOpen || paletteOpen) && 'max-lg:z-(--z-palette)',
          'max-lg:top-(--dock-inset-top) max-lg:w-[min(calc(100%-16px-env(safe-area-inset-left)-env(safe-area-inset-right)),460px)]',
          'lg:top-(--dock-inset-top) lg:w-[min(calc(100%-2*var(--page-gutter)),var(--page-max))]',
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
            if (event.pointerType !== 'mouse') return;
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty('--dock-x', `${event.clientX - rect.left}px`);
          }}
          className={cn(
            'glass relative isolate flex items-center transition-colors duration-150',
            'max-lg:h-14 max-lg:gap-2 max-lg:rounded-xs max-lg:border max-lg:border-line-strong max-lg:bg-surface-solid! max-lg:px-2.5 max-lg:py-0 max-lg:shadow-[0_1px_2px_var(--theme-shadow-soft),0_12px_30px_var(--theme-shadow-strong),inset_0_1px_0_var(--theme-highlight)] dark:max-lg:bg-[color-mix(in_srgb,var(--theme-ink)_7%,var(--theme-surface-solid))]!',
            'lg:grid lg:h-(--dock-height) lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:justify-between lg:gap-3 lg:rounded-xs lg:border lg:border-line-strong/80 lg:px-3.5 lg:py-1 xl:gap-4 xl:px-5',
            'lg:shadow-[0_1px_2px_var(--theme-shadow-soft),0_12px_32px_var(--theme-shadow),inset_0_1px_0_var(--theme-highlight)]',
          )}
        >
          {/* Pointer specular light across top glass */}
          <span
            aria-hidden="true"
            data-slot="dock-light"
            className="pointer-events-none absolute inset-0 rounded-xs opacity-0 transition-opacity duration-300 ease-trace max-lg:hidden pointer-fine:group-hover/dock:opacity-100"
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
            className="pointer-events-none absolute inset-x-4 bottom-px h-0.75 overflow-hidden rounded-xs opacity-75 max-lg:inset-x-3 max-lg:bottom-0 max-lg:top-auto max-lg:rounded-xs"
          >
            <span
              ref={progressRef}
              className="absolute inset-0 origin-left"
              style={{ transform: 'scaleX(0)' }}
            >
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[linear-gradient(90deg,transparent,var(--theme-accent-line))] opacity-75" />
              <span className="absolute top-1/2 right-0 size-1.25 -translate-y-1/2 rounded-xs bg-primary-line shadow-[0_0_8px_var(--theme-accent-glow)] motion-reduce:hidden" />
            </span>
          </span>

          {/* Left: Edge-to-edge rounded-xs portrait + Brand name */}
          <Link
            href="/"
            aria-current={current === 'home' ? 'page' : undefined}
            className={cn(
              linkClassName('home'),
              'group/mark max-lg:flex-none max-lg:justify-start lg:justify-self-start lg:gap-2.5 lg:px-1.5 lg:py-1',
            )}
            {...hoverProps('home')}
          >
            <span
              className="relative grid h-8 w-8 min-h-8 min-w-8 shrink-0 place-items-center overflow-hidden rounded-full lg:h-7 lg:w-7 lg:min-h-7 lg:min-w-7"
              aria-hidden="true"
            >
              <Monogram
                monogram={identity.monogram}
                avatarUrl={identity.avatarUrl}
                alt={identity.fullName}
                showDot={false}
                circular
                className="size-8 rounded-full overflow-hidden transition-transform duration-300 ease-trace group-hover/mark:-translate-y-px lg:size-7"
              />
            </span>
            <span
              className={cn(
                'relative z-1 inline-block max-w-[min(45vw,12rem)] shrink-0 truncate whitespace-nowrap text-[14.5px] font-semibold tracking-[-0.015em] lg:max-w-none lg:text-[14px]',
                current === 'home' ? 'text-foreground' : 'text-foreground/90',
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
                aria-current={current === 'work' ? 'page' : undefined}
                className={linkClassName('work')}
                {...hoverProps('work')}
              >
                {navItem('work', messages.nav.work, <WorkIcon />)}
              </Link>
            </li>
            <li className="min-w-0 flex-1 lg:flex-none lg:shrink-0">
              <Link
                href="/story"
                aria-current={current === 'story' ? 'page' : undefined}
                className={linkClassName('story')}
                {...hoverProps('story')}
              >
                {navItem('story', messages.nav.story, <StoryIcon />)}
              </Link>
            </li>
            <li className="min-w-0 flex-1 lg:flex-none lg:shrink-0">
              <Link
                href="/resume"
                aria-current={current === 'resume' ? 'page' : undefined}
                className={linkClassName('resume')}
                {...hoverProps('resume')}
              >
                {navItem('resume', messages.nav.resume, <ResumeIcon />)}
              </Link>
            </li>
            <li className="min-w-0 flex-1 lg:flex-none lg:shrink-0">
              <Link
                href="/links"
                aria-current={current === 'links' ? 'page' : undefined}
                className={linkClassName('links')}
                {...hoverProps('links')}
              >
                {navItem('links', messages.nav.links, <LinksIcon />)}
              </Link>
            </li>
            <li className="hidden min-w-0 lg:block lg:shrink-0">
              <Link
                href="/notes"
                aria-current={current === 'notes' ? 'page' : undefined}
                className={linkClassName('notes')}
                {...hoverProps('notes')}
              >
                {navItem('notes', messages.nav.notes, <NotesIcon />)}
              </Link>
            </li>
            <li className="hidden min-w-0 lg:block lg:shrink-0">
              <Link
                href="/now"
                aria-current={current === 'now' ? 'page' : undefined}
                className={linkClassName('now')}
                {...hoverProps('now')}
              >
                {navItem('now', messages.nav.now, <NowIcon />)}
              </Link>
            </li>
          </ul>

          {/* Right: Search Command Bar + Theme/Accent Toggle */}
          <div className="ml-auto flex min-w-0 shrink-0 items-center gap-1.5 lg:ml-0 lg:flex-none lg:justify-self-end lg:gap-1.5">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={paletteOpen}
              aria-label={messages.nav.searchPlaceholder}
              aria-keyshortcuts="Meta+K Control+K /"
              onClick={() => onOpenCommandPalette('search')}
              className={cn(
                'pressable relative inline-flex h-9.5 min-h-9.5 w-9.5 min-w-9.5 shrink-0 items-center justify-center whitespace-nowrap rounded-xs border border-line bg-transparent text-ink-soft outline-hidden hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                'lg:h-8 lg:min-h-8 lg:w-auto lg:min-w-0 lg:gap-2 lg:rounded-xs lg:border-line lg:bg-[color-mix(in_srgb,var(--theme-ink)_4%,transparent)] lg:px-2.5 lg:hover:border-line-strong lg:hover:bg-[color-mix(in_srgb,var(--theme-ink)_7%,transparent)]',
              )}
            >
              <SearchIcon className="size-4.5 shrink-0 lg:size-4" />
              <span className="hidden text-[13px] text-muted-foreground lg:inline">
                {messages.nav.searchPlaceholder}
              </span>
              <kbd className="hidden h-5 shrink-0 items-center justify-center whitespace-nowrap rounded-xs border px-1.5 font-mono text-[10px] leading-none lg:inline-flex">
                Ctrl K
              </kbd>
            </button>

            <ThemeAccentPopover className="h-9.5 w-9.5 min-h-9.5 min-w-9.5 shrink-0 lg:h-8 lg:w-8 lg:min-h-8 lg:min-w-8" />

            <DialogPrimitive.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <DialogPrimitive.Trigger asChild>
                <button
                  type="button"
                  aria-label={locale === 'bn' ? 'মেনু খুলুন' : 'Open menu'}
                  className="pressable inline-flex h-9.5 min-h-9.5 w-9.5 min-w-9.5 shrink-0 items-center justify-center rounded-xs border border-line bg-transparent text-ink-soft outline-hidden transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
                >
                  <Menu className="size-4.5 shrink-0" aria-hidden="true" />
                </button>
              </DialogPrimitive.Trigger>
              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay
                  forceMount
                  data-slot="mobile-menu-backdrop"
                  className="fixed inset-0 z-(--z-overlay) bg-black/35"
                />
                <DialogPrimitive.Content
                  forceMount
                  data-slot="mobile-menu-panel"
                  aria-hidden={!mobileMenuOpen}
                  inert={!mobileMenuOpen}
                  className="glass fixed top-[calc(var(--mobile-nav-bottom,calc(env(safe-area-inset-top)+64px))-1px)] right-(--mobile-nav-right,8px) left-auto! z-(--z-palette) flex max-h-[calc(100dvh-6rem)] w-[min(calc(100vw-24px),264px)] flex-col overflow-y-auto rounded-xs rounded-t-none border border-line-strong bg-surface-solid! p-1.5 pb-[calc(12px+env(safe-area-inset-bottom))] text-foreground shadow-raised outline-hidden data-[state=closed]:pointer-events-none dark:bg-[color-mix(in_srgb,var(--theme-ink)_7%,var(--theme-surface-solid))]!"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-line px-2.5 py-1.5">
                    <div className="min-w-0">
                      <DialogPrimitive.Title className="m-0 text-[15px] font-semibold tracking-tight">
                        {locale === 'bn' ? 'নেভিগেশন' : 'Navigate'}
                      </DialogPrimitive.Title>
                      <DialogPrimitive.Description className="mt-0.5 line-clamp-1 text-xs text-ink-soft">
                        {locale === 'bn'
                          ? 'একটি পৃষ্ঠা বা যোগাযোগের উপায় বেছে নিন।'
                          : 'Choose a page or contact directly.'}
                      </DialogPrimitive.Description>
                    </div>
                    <DialogPrimitive.Close asChild>
                      <button
                        type="button"
                        aria-label={locale === 'bn' ? 'মেনু বন্ধ করুন' : 'Close menu'}
                        className="pressable inline-flex size-8 shrink-0 items-center justify-center rounded-xs border border-line bg-transparent text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>
                    </DialogPrimitive.Close>
                  </div>

                  <nav
                    aria-label={locale === 'bn' ? 'প্রধান পৃষ্ঠা' : 'Main pages'}
                    className="mt-2 grid gap-1"
                  >
                    {mobileRoutes.map((route) => {
                      const active = current === route.key;
                      return (
                        <Link
                          key={route.key}
                          href={route.href}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            'pressable flex h-8 min-h-8 items-center gap-2 rounded-xs border border-transparent px-2.5 text-[12.5px] font-medium text-ink-soft no-underline outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                            active
                              ? 'border-primary/30 bg-accent-soft text-foreground'
                              : 'hover:bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)] hover:text-foreground',
                          )}
                        >
                          <span className="grid size-7 shrink-0 place-items-center rounded-xs bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)] text-muted-foreground [&_svg]:size-3.5">
                            {route.icon}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{route.label}</span>
                          {active ? (
                            <span
                              className="size-1.5 shrink-0 rounded-full bg-primary"
                              aria-hidden="true"
                            />
                          ) : null}
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-auto grid grid-cols-1 gap-1.5 border-t border-line pt-2.5">
                    <a
                      href="https://wa.me/8801571527837"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable flex h-8 min-h-8 items-center gap-2 rounded-xs border border-line bg-transparent px-2.5 text-xs font-medium text-foreground no-underline outline-hidden transition-colors hover:border-line-strong hover:bg-[color-mix(in_srgb,var(--theme-ink)_4%,transparent)] focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <MessageCircle
                        className="size-4 shrink-0 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>{locale === 'bn' ? 'WhatsApp-এ যোগাযোগ' : 'Business WhatsApp'}</span>
                      <ArrowUpRight
                        className="ml-auto size-3.5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </a>
                    <a
                      href="mailto:sahabulislamsifat@gmail.com"
                      className="pressable flex h-8 min-h-8 min-w-0 items-center gap-2 rounded-xs border border-line bg-transparent px-2.5 text-xs font-medium text-foreground no-underline outline-hidden transition-colors hover:border-line-strong hover:bg-[color-mix(in_srgb,var(--theme-ink)_4%,transparent)] focus-visible:outline-2 focus-visible:outline-ring"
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
