"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useTheme } from "@/components/providers/theme-provider";
import { ACCENT_OPTIONS, type ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/utils";

const THEME_MODES: ReadonlyArray<{
  mode: ThemeMode;
  label: string;
  Icon: typeof Sun;
}> = [
  { mode: "light", label: "Light", Icon: Sun },
  { mode: "dark", label: "Dark", Icon: Moon },
  { mode: "auto", label: "Auto", Icon: Monitor },
];

export function ThemeAccentPopover({
  align = "end",
  triggerClassName,
}: {
  align?: "start" | "center" | "end";
  triggerClassName?: string;
}) {
  const { themeMode, resolvedTheme, accent, setThemeMode, setAccent } =
    useTheme();
  const [open, setOpen] = React.useState(false);

  const activeAccent =
    ACCENT_OPTIONS.find((item) => item.id === accent) ?? ACCENT_OPTIONS[1];

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={`Appearance settings (${resolvedTheme}, ${activeAccent.label} accent)`}
          className={cn(
            "relative inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface/80 text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            triggerClassName
          )}
        >
          {resolvedTheme === "dark" ? (
            <Moon className="size-3.5" />
          ) : (
            <Sun className="size-3.5" />
          )}
          <span
            aria-hidden="true"
            className="absolute right-1 bottom-1 size-1.5 rounded-full bg-accent ring-1 ring-surface"
          />
        </button>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align={align}
          sideOffset={12}
          className="z-50 w-[264px] rounded-sm border border-border-subtle bg-glass p-3.5 text-text-primary shadow-card backdrop-blur-xl outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
        >
          <div className="space-y-3.5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-text-muted uppercase">
                  Theme
                </span>
                <span className="font-mono text-[10px] text-text-muted">
                  {themeMode === "auto" ? `auto (${resolvedTheme})` : resolvedTheme}
                </span>
              </div>

              <div
                role="group"
                aria-label="Theme mode"
                className="grid grid-cols-3 gap-1 rounded-sm border border-border-subtle bg-subtle p-0.5"
              >
                {THEME_MODES.map(({ mode, label, Icon }) => {
                  const isActive = themeMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setThemeMode(mode)}
                      aria-pressed={isActive}
                      className={cn(
                        "inline-flex h-7 items-center justify-center gap-1.5 rounded-sm text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        isActive
                          ? "border border-border-subtle bg-surface text-text-primary shadow-xs"
                          : "text-text-secondary hover:text-text-primary"
                      )}
                    >
                      <Icon className="size-3" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-border-subtle pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-text-muted uppercase">
                  Accent
                </span>
                <span className="font-mono text-[10px] text-accent">
                  {activeAccent.label}
                </span>
              </div>

              <div
                role="group"
                aria-label="Accent color"
                className="grid grid-cols-6 gap-1.5"
              >
                {ACCENT_OPTIONS.map((option) => {
                  const isActive = accent === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      title={option.label}
                      aria-label={`${option.label} accent`}
                      aria-pressed={isActive}
                      onClick={() => setAccent(option.id)}
                      className={cn(
                        "flex h-8 items-center justify-center rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        isActive
                          ? "border-border-strong bg-surface shadow-xs"
                          : "border-transparent bg-subtle hover:border-border-subtle hover:bg-surface-hover"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-3.5 rounded-full transition-transform",
                          isActive &&
                            "scale-110 ring-2 ring-text-primary ring-offset-2 ring-offset-surface"
                        )}
                        style={{ backgroundColor: option.swatch }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
