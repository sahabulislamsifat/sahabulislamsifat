'use client';

import * as React from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Moon, Sun } from 'lucide-react';
import { ThemeModeGlyph } from '@/components/chrome/chrome-icons';
import { MenuIndicator, MenuSurface } from '@/components/ui/portfolio-primitives';
import { useLocale } from '@/components/providers/locale-provider';
import { useTheme } from '@/components/providers/theme-provider';
import { ACCENT_OPTIONS, THEME_MODES, THEME_MODE_LABELS, type ThemeMode } from '@/lib/theme';
import { cn } from '@/lib/utils';

export function ThemeAccentPopover({
  align = 'end',
  className,
}: {
  align?: 'start' | 'center' | 'end';
  className?: string;
}) {
  const { messages } = useLocale();
  const { themeMode, resolvedTheme, accent, transitioning, setThemeMode, setAccent } = useTheme();
  const [open, setOpen] = React.useState(false);

  const modeLabels: Record<ThemeMode, string> = {
    light: messages.chrome.themeLight,
    dark: messages.chrome.themeDark,
    auto: messages.chrome.themeAuto,
  };

  const activeAccent = ACCENT_OPTIONS.find((item) => item.id === accent) ?? ACCENT_OPTIONS[1];

  const swatchColor = (option: (typeof ACCENT_OPTIONS)[number]) =>
    resolvedTheme === 'dark' ? option.darkSwatch : option.swatch;

  const selectTheme = (mode: ThemeMode, source: HTMLButtonElement) => {
    if (transitioning || mode === themeMode) return;
    void setThemeMode(mode, source).then(() => {
      if (source.isConnected && document.activeElement !== source) {
        source.focus({ preventScroll: true });
      }
    });
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="popover-trigger"
          aria-label={`${messages.chrome.appearancePrefix} ${modeLabels[themeMode] ?? THEME_MODE_LABELS[themeMode]} / ${activeAccent.label}`}
          aria-haspopup="dialog"
          className={cn(
            'pressable relative grid size-11 shrink-0 place-items-center rounded-xs border border-transparent bg-transparent p-0 text-ink-soft outline-hidden hover:bg-[color-mix(in_srgb,var(--theme-ink)_6%,transparent)] hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:bg-[color-mix(in_srgb,var(--theme-ink)_7%,transparent)] aria-expanded:text-foreground sm:size-9',
            className,
          )}
        >
          <Sun className="hidden size-4.5 shrink-0 dark:block lg:size-4" aria-hidden="true" />
          <Moon className="block size-4.5 shrink-0 dark:hidden lg:size-4" aria-hidden="true" />
          <span
            className="absolute right-2 bottom-2 h-2 w-2 shrink-0 rounded-full ring-2 ring-paper lg:right-1.75 lg:bottom-1.75"
            style={{ background: 'var(--theme-accent)' }}
            aria-hidden="true"
          />
        </button>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align={align}
          sideOffset={8}
          collisionPadding={12}
          className="appearance-pop z-(--z-palette) w-auto rounded-xs border-0 bg-transparent p-0 shadow-none ring-0 outline-hidden"
        >
          <MenuSurface className="flex w-[min(220px,calc(100vw-24px))] flex-col gap-1.5 rounded-xs border border-line-strong bg-surface-solid! p-2 shadow-raised max-lg:rounded-t-none lg:mt-1.5 lg:w-59.5 lg:gap-2 lg:p-2.5 dark:bg-[color-mix(in_srgb,var(--theme-ink)_7%,var(--theme-surface-solid))]!">
            <p
              className="mono-label px-1 pt-0.5 text-[10px] leading-none text-muted-foreground"
              aria-hidden="true"
            >
              {messages.chrome.themeLabel}
            </p>
            <div
              className="grid grid-cols-3 gap-0.5 rounded-xs bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)] p-0.5"
              role="group"
              aria-label={messages.chrome.themeLabel}
            >
              {THEME_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={themeMode === mode}
                  aria-disabled={transitioning || undefined}
                  onClick={(event) => selectTheme(mode, event.currentTarget)}
                  className="pressable relative flex h-7 min-h-7 items-center justify-center gap-1 rounded-xs border-0 bg-transparent px-1 text-[11px] font-medium whitespace-nowrap text-muted-foreground outline-hidden hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:text-foreground aria-disabled:pointer-events-none lg:h-7.5 lg:min-h-7.5 lg:px-1.5 lg:text-[11.5px]"
                >
                  {themeMode === mode ? (
                    <MenuIndicator
                      className="rounded-xs bg-surface-raised shadow-raised"
                      layoutId="appearance-mode-indicator"
                      transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
                    />
                  ) : null}
                  <span className="relative z-1 shrink-0 [&_svg]:size-3">
                    <ThemeModeGlyph mode={mode} />
                  </span>
                  <span className="relative z-1 truncate">
                    {modeLabels[mode] ?? THEME_MODE_LABELS[mode]}
                  </span>
                </button>
              ))}
            </div>

            <p className="mono-label flex items-baseline justify-between px-1 pt-0.5 text-[10px] leading-none text-muted-foreground">
              <span aria-hidden="true">{messages.chrome.accentLabel}</span>
              <span
                className="text-[11px] tracking-normal text-foreground normal-case"
                aria-hidden="true"
              >
                {activeAccent.label}
              </span>
            </p>

            <div
              className="grid grid-cols-6 justify-items-center gap-0.5"
              role="group"
              aria-label={messages.chrome.accentColorAria}
            >
              {ACCENT_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-label={option.label}
                  aria-pressed={accent === option.id}
                  aria-disabled={transitioning || undefined}
                  onClick={(event) => {
                    if (transitioning || accent === option.id) return;
                    const source = event.currentTarget;
                    void setAccent(option.id, source).then(() => {
                      if (source.isConnected && document.activeElement !== source) {
                        source.focus({ preventScroll: true });
                      }
                    });
                  }}
                  className="pressable group/swatch grid size-7.5 place-items-center rounded-xs border-0 bg-transparent p-0 outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring aria-disabled:pointer-events-none lg:size-8"
                >
                  <span
                    className="grid size-4.5 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] transition-[scale,box-shadow] duration-200 ease-trace group-hover/swatch:scale-110 group-aria-pressed/swatch:shadow-[0_0_0_2px_var(--theme-surface-solid),0_0_0_3.5px_currentColor] lg:size-5"
                    style={{
                      background: swatchColor(option),
                      color: swatchColor(option),
                    }}
                    aria-hidden="true"
                  >
                    {accent === option.id ? (
                      <svg
                        viewBox="0 0 16 16"
                        className="size-2.5 fill-none stroke-white stroke-[2.2] [stroke-linecap:round] [stroke-linejoin:round] dark:stroke-[#0a0a0c]"
                      >
                        <path d="m4 8.4 2.6 2.4L12 5.4" />
                      </svg>
                    ) : null}
                  </span>
                </button>
              ))}
            </div>
          </MenuSurface>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
