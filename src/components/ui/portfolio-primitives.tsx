"use client";

import * as React from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import {
  isMotionValue,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cva, type VariantProps } from "class-variance-authority";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const noopSubscribe = () => () => {};

export function useHydrated(): boolean {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

export function useMediaQuery(query: string, serverValue = false): boolean {
  return React.useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

export function usePointerFine(): boolean {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

export function useOffscreenPause(
  ref: RefObject<HTMLElement | null>,
  enabled = true
) {
  React.useEffect(() => {
    const element = ref.current;
    if (!element || !enabled || typeof IntersectionObserver === "undefined") {
      return;
    }
    let visible = true;
    const apply = () => {
      if (visible && document.visibilityState === "visible") {
        element.removeAttribute("data-paused");
      } else {
        element.setAttribute("data-paused", "");
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true;
        apply();
      },
      { rootMargin: "120px" }
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", apply);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", apply);
      element.removeAttribute("data-paused");
    };
  }, [ref, enabled]);
}

/** Floating glass surface for menus and popovers matching the external design reference. */
export function MenuSurface({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="menu-surface"
      data-material="glass"
      className={cn("glass rounded-sm text-foreground", className)}
      {...props}
    />
  );
}

/** Sliding selection indicator with Framer Motion shared layoutId. */
export function MenuIndicator({
  className,
  ...props
}: React.ComponentProps<typeof motion.span>) {
  return (
    <motion.span
      data-slot="menu-indicator"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-0 rounded-xs bg-[color-mix(in_srgb,var(--theme-ink)_7%,transparent)]",
        className
      )}
      {...props}
    />
  );
}

/** 8px subtle corner L-brackets + 1px specular top line for architectural showcase frames. */
export function ArchitecturalCorners({
  className,
  tone = "subtle",
}: {
  className?: string;
  tone?: "subtle" | "accent";
}) {
  const cornerColor =
    tone === "accent" ? "border-primary-line/45" : "border-line-strong/80";
  return (
    <span
      aria-hidden="true"
      data-slot="arch-corners"
      className={cn("pointer-events-none absolute inset-0 z-10", className)}
    >
      <span
        className={cn(
          "absolute top-2 left-2 size-2 border-t border-l",
          cornerColor
        )}
      />
      <span
        className={cn(
          "absolute top-2 right-2 size-2 border-t border-r",
          cornerColor
        )}
      />
      <span
        className={cn(
          "absolute bottom-2 left-2 size-2 border-b border-l",
          cornerColor
        )}
      />
      <span
        className={cn(
          "absolute right-2 bottom-2 size-2 border-r border-b",
          cornerColor
        )}
      />
    </span>
  );
}

/** Monospace coordinate label. */
export function MonoLabel({
  className,
  tone = "muted",
  ...props
}: React.ComponentProps<"span"> & { tone?: "muted" | "accent" | "ink" }) {
  return (
    <span
      data-slot="mono-label"
      className={cn(
        "mono-label",
        tone === "muted" && "text-muted-foreground",
        tone === "accent" && "text-primary-text",
        tone === "ink" && "text-foreground",
        className
      )}
      {...props}
    />
  );
}

/** Keeps trailing year ranges paired onto a single line when wrapping. */
export function DatedLabel({ label }: { label: string }) {
  const match = label.match(/^(.*?)\s*·\s*([^·]*\d{4})\s*$/u);
  if (!match) return <>{label}</>;
  return (
    <>
      {match[1]?.trim()} ·{" "}
      <span className="whitespace-nowrap">{match[2]?.trim()}</span>
    </>
  );
}

/** Small monospace eyebrow above headings. */
export function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="eyebrow"
      className={cn(
        "mono-label mb-4 min-w-0 max-w-full break-words text-primary-text [overflow-wrap:anywhere]",
        className
      )}
      {...props}
    />
  );
}

/** Major section container using shared vertical spacing rhythm. */
export function Section({
  className,
  spacing = "default",
  ...props
}: React.ComponentProps<"section"> & {
  spacing?: "default" | "compact" | "none";
}) {
  return (
    <section
      data-slot="section"
      className={cn(
        "min-w-0",
        spacing === "default" && "py-[calc(var(--section-space)/2)]",
        spacing === "compact" && "py-[calc(var(--section-space-sm)/2)]",
        className
      )}
      {...props}
    />
  );
}

/** Monospace coordinate section header (`01 — Work`). */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  actions,
  level = 2,
  align = "start",
  id,
  className,
  titleClassName,
  ...props
}: {
  index?: React.ReactNode;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  level?: 2 | 3;
  align?: "start" | "center";
  id?: string;
  className?: string;
  titleClassName?: string;
} & Omit<React.ComponentProps<"header">, "children" | "title" | "id">) {
  const Heading = level === 2 ? "h2" : "h3";
  const centered = align === "center";
  return (
    <header
      data-slot="section-heading"
      className={cn(
        "mb-[clamp(40px,6vw,72px)] grid min-w-0 gap-x-10 gap-y-6",
        actions && !centered && "md:grid-cols-[minmax(0,1fr)_auto] md:items-end",
        centered && "justify-items-center text-center",
        className
      )}
      {...props}
    >
      <div className={cn("min-w-0", centered && "flex flex-col items-center")}>
        {index || eyebrow ? (
          <p className="mono-label m-0 mb-5 flex items-center gap-2.5 text-muted-foreground">
            {index ? <span className="text-primary-text">{index}</span> : null}
            {index && eyebrow ? (
              <span aria-hidden="true" className="h-px w-5 bg-line-strong" />
            ) : null}
            {eyebrow ? <span>{eyebrow}</span> : null}
          </p>
        ) : null}
        <Heading
          id={id}
          className={cn(
            "m-0 min-w-0 max-w-[22ch] break-words text-title text-balance",
            centered && "mx-auto",
            titleClassName
          )}
        >
          {title}
        </Heading>
        {description ? (
          <p
            className={cn(
              "mt-5 mb-0 min-w-0 max-w-[58ch] break-words text-lead text-muted-foreground",
              centered && "mx-auto"
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex min-w-0 flex-wrap gap-2.5">{actions}</div>
      ) : null}
    </header>
  );
}

/** Neutral pill badge for stack tools and capabilities. */
export function Tag({
  className,
  ...props
}: React.ComponentProps<typeof Badge>) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex h-auto min-h-7 min-w-0 max-w-full shrink flex-wrap items-center justify-center gap-1 whitespace-normal break-words border-line bg-[color-mix(in_srgb,var(--theme-ink)_3%,transparent)] px-2.5 py-1 text-left text-[12.5px] font-medium text-ink-soft [overflow-wrap:anywhere]",
        className
      )}
      {...props}
    />
  );
}

export function TagList({
  items,
  max,
  className,
}: {
  items: readonly string[];
  max?: number;
  className?: string;
}) {
  const { locale } = useHydratedLocale();
  const visible = max !== undefined ? items.slice(0, max) : items;
  const hiddenCount = Math.max(0, items.length - visible.length);
  return (
    <div
      data-slot="tag-list"
      className={cn(
        "flex min-w-0 max-w-full flex-wrap gap-1.5 [&>*]:min-w-0 [&>*]:max-w-full",
        className
      )}
    >
      {visible.map((item) => (
        <Tag key={item}>{item}</Tag>
      ))}
      {hiddenCount > 0 ? (
        <Tag>
          {locale === "bn" ? `+আরও ${hiddenCount}টি` : `+${hiddenCount} more`}
        </Tag>
      ) : null}
    </div>
  );
}

type StatusBadgeProps = React.ComponentProps<typeof Badge> & {
  tone?: "neutral" | "signal" | "accent" | "success";
};

export function StatusBadge({
  className,
  tone = "neutral",
  ...props
}: StatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "inline-flex h-auto min-h-6 min-w-0 max-w-full shrink flex-wrap items-center justify-center gap-1.5 whitespace-normal break-words border-0 bg-[color-mix(in_srgb,var(--theme-ink)_6%,transparent)] px-2.5 py-0.5 text-left text-xs font-medium text-foreground [overflow-wrap:anywhere]",
        tone === "signal" &&
          "bg-[color-mix(in_srgb,var(--theme-signal)_13%,transparent)] text-signal",
        tone === "accent" && "bg-primary-soft text-primary-text",
        tone === "success" &&
          "bg-[color-mix(in_srgb,var(--theme-success)_13%,transparent)] text-success",
        className
      )}
      {...props}
    />
  );
}

/** Live status dot with ping animation unless reduced motion is set. */
export function StatusDot({
  className,
  tone = "success",
  pulse = true,
  ...props
}: React.ComponentProps<"span"> & {
  tone?: "success" | "accent" | "muted";
  pulse?: boolean;
}) {
  const color =
    tone === "success"
      ? "bg-success"
      : tone === "accent"
        ? "bg-primary"
        : "bg-muted-foreground";
  return (
    <span
      data-slot="status-dot"
      aria-hidden="true"
      className={cn(
        "relative inline-grid size-2 shrink-0 place-items-center",
        className
      )}
      {...props}
    >
      {pulse ? (
        <span
          className={cn(
            "absolute inset-0 rounded-full motion-safe:animate-ping-soft motion-reduce:hidden",
            color
          )}
        />
      ) : null}
      <span className={cn("relative size-2 rounded-full", color)} />
    </span>
  );
}

/** Keyboard shortcut key cap matching the external design reference. */
export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-grid h-5 min-w-5 place-items-center rounded-xs border border-line-strong bg-surface-solid px-1 font-mono text-[11px] leading-none font-medium text-muted-foreground shadow-[0_1px_0_var(--theme-line)]",
        className
      )}
      {...props}
    />
  );
}

export type CopyStatus = "idle" | "copied" | "failed";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted contexts
  }
  const focused = document.activeElement;
  const field = document.createElement("textarea");
  try {
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    if (focused instanceof HTMLElement && focused !== document.activeElement) {
      focused.focus({ preventScroll: true });
    }
  }
}

export function useCopyToClipboard(resetAfter = 1800) {
  const [status, setStatus] = React.useState<CopyStatus>("idle");
  const timerRef = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timerRef.current), []);
  const copy = React.useCallback(
    async (text: string) => {
      const ok = await writeClipboard(text);
      setStatus(ok ? "copied" : "failed");
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setStatus("idle"), resetAfter);
      return ok;
    },
    [resetAfter]
  );
  return { status, copied: status === "copied", copy };
}

function CopyGlyph({ status }: { status: CopyStatus }) {
  return (
    <span className="relative grid size-4 place-items-center" aria-hidden="true">
      <svg
        viewBox="0 0 16 16"
        className={cn(
          "col-start-1 row-start-1 size-4 fill-none stroke-current stroke-[1.4] transition-[opacity,scale] duration-200 ease-trace [stroke-linejoin:round]",
          status === "idle" ? "scale-100 opacity-100" : "scale-50 opacity-0"
        )}
      >
        <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
        <path d="M10.75 5.25v-1.5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1.5" />
      </svg>
      <svg
        viewBox="0 0 16 16"
        className={cn(
          "absolute size-4 fill-none stroke-current stroke-[1.8] transition-[opacity,scale] duration-200 ease-trace [stroke-linecap:round] [stroke-linejoin:round]",
          status === "copied" ? "scale-100 opacity-100" : "scale-50 opacity-0"
        )}
      >
        <path d="m3.5 8.4 3 2.85 6-6.5" />
      </svg>
      <svg
        viewBox="0 0 16 16"
        className={cn(
          "absolute size-4 fill-none stroke-current stroke-[1.6] transition-[opacity,scale] duration-200 ease-trace [stroke-linecap:round]",
          status === "failed" ? "scale-100 opacity-100" : "scale-50 opacity-0"
        )}
      >
        <path d="M8 4.5v4.25M8 11.5v.01" />
      </svg>
    </span>
  );
}

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Couldn't copy",
  announcement = "Copied to clipboard",
  onCopied,
  variant = "outline",
  size = "default",
  className,
  "aria-label": ariaLabel,
}: {
  value: string;
  label?: ReactNode;
  copiedLabel?: ReactNode;
  failedLabel?: ReactNode;
  announcement?: string;
  onCopied?: () => void;
  className?: string;
  "aria-label"?: string;
} & VariantProps<typeof buttonVariants>) {
  const { status, copy } = useCopyToClipboard();

  const text =
    status === "copied"
      ? copiedLabel
      : status === "failed"
        ? failedLabel
        : label;

  return (
    <button
      type="button"
      data-slot="button"
      aria-label={ariaLabel}
      onClick={() => {
        void copy(value).then((ok) => {
          if (ok) onCopied?.();
        });
      }}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      <CopyGlyph status={status} />
      {text !== null ? <span>{text}</span> : null}
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied" ? announcement : ""}
      </span>
    </button>
  );
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function TraceLine({
  orientation = "vertical",
  progress,
  duration = 3.2,
  delay,
  restAt = 0.5,
  track = true,
  className,
  style,
}: {
  orientation?: "vertical" | "horizontal";
  progress?: number | MotionValue<number>;
  duration?: number;
  delay?: number;
  restAt?: number;
  track?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const mode = progress === undefined ? "travel" : "progress";
  const fallback = useMotionValue(
    typeof progress === "number" ? clamp01(progress) : 0
  );
  React.useEffect(() => {
    if (typeof progress === "number") fallback.set(clamp01(progress));
  }, [fallback, progress]);
  const source = isMotionValue(progress) ? progress : fallback;
  const runnerOffset = useTransform(
    source,
    (value) => `${(clamp01(value) - 1) * 100}%`
  );
  const litScale = useTransform(source, (value) => clamp01(value));
  useOffscreenPause(rootRef, mode === "travel");
  const vertical = orientation === "vertical";

  return (
    <div
      ref={rootRef}
      data-slot="trace-line"
      data-orientation={orientation}
      data-mode={mode}
      aria-hidden="true"
      className={cn(
        vertical ? "h-full w-3" : "h-3 w-full",
        "shrink-0",
        className
      )}
      style={
        {
          "--trace-duration": `${duration}s`,
          "--trace-rest": String(clamp01(restAt)),
          ...style,
        } as CSSProperties
      }
    >
      {track ? (
        <span
          data-trace-part="track"
          className={cn(
            "absolute bg-line-strong",
            vertical
              ? "inset-y-0 left-[calc(50%-0.5px)] w-px"
              : "inset-x-0 top-[calc(50%-0.5px)] h-px"
          )}
        />
      ) : null}
      {mode === "progress" ? (
        <motion.span
          data-trace-part="lit"
          className={cn(
            "absolute bg-[linear-gradient(var(--trace-lit-angle),color-mix(in_srgb,var(--theme-accent-line)_25%,transparent),var(--theme-accent-line))] motion-reduce:hidden",
            vertical
              ? "inset-y-0 left-[calc(50%-0.75px)] w-[1.5px] origin-top [--trace-lit-angle:180deg]"
              : "inset-x-0 top-[calc(50%-0.75px)] h-[1.5px] origin-left [--trace-lit-angle:90deg]"
          )}
          style={vertical ? { scaleY: litScale } : { scaleX: litScale }}
        />
      ) : null}
      <motion.span
        data-trace-part="runner"
        className={mode === "progress" ? "motion-reduce:hidden" : undefined}
        style={
          mode === "progress"
            ? vertical
              ? { y: runnerOffset }
              : { x: runnerOffset }
            : delay
              ? { animationDelay: `${delay}s` }
              : undefined
        }
      >
        <span data-trace-part="dot" />
      </motion.span>
    </div>
  );
}

export interface TraceStackLayer {
  label: string;
  note?: string;
  tone?: "default" | "accent" | "error" | "muted";
}

export function TraceStack({
  layers,
  open = false,
  className,
  children,
}: {
  layers: readonly TraceStackLayer[];
  open?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  useOffscreenPause(ref);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="trace-stack"
      data-open={open || undefined}
      className={cn("trace-stack relative", className)}
      style={{ "--count": layers.length } as CSSProperties}
    >
      <div className="trace-stack__rig">
        {layers.map((layer, index) => (
          <div
            key={layer.label}
            className="trace-stack__plane"
            data-tone={layer.tone ?? "default"}
            data-first={index === 0 || undefined}
            style={{ "--i": index } as CSSProperties}
          >
            {index === 0 ? (
              <span className="trace-stack__chrome">
                <i />
                <i />
                <i />
              </span>
            ) : null}
            <span className="trace-stack__label">
              <span>{layer.label}</span>
              {layer.note ? (
                <span className="trace-stack__note">{layer.note}</span>
              ) : null}
            </span>
            <span className="trace-stack__node" />
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

/** Quiet rounded surface for empty project or career lists. */
export function EmptyState({
  title,
  description,
  children,
  className,
  level = 2,
  ...props
}: {
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
  className?: string;
  level?: 2 | 3;
} & Omit<React.ComponentProps<"div">, "children" | "title">) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "rounded-sm border border-dashed border-line-strong bg-[color-mix(in_srgb,var(--theme-ink)_2%,transparent)] px-6 py-14 text-center",
        className
      )}
      {...props}
    >
      <Heading className="m-0 text-headline text-foreground">{title}</Heading>
      <p className="mx-auto mt-2.5 mb-0 max-w-[46ch] text-small text-muted-foreground">
        {description}
      </p>
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}

const pageShellVariants = cva(
  "mx-auto w-full min-w-0 max-w-full pl-[max(var(--page-gutter),env(safe-area-inset-left))] pr-[max(var(--page-gutter),env(safe-area-inset-right))]",
  {
    variants: {
      width: {
        default: "max-w-[calc(var(--page-max)+2*var(--page-gutter))]",
        wide: "max-w-[calc(var(--page-max-wide)+2*var(--page-gutter))]",
        narrow: "max-w-[calc(920px+2*var(--page-gutter))]",
        reading: "max-w-[calc(var(--reading-max)+2*var(--page-gutter))]",
      },
      spacing: {
        default: "pt-[clamp(40px,7vw,96px)] pb-(--section-space-sm)",
        compact: "pt-[clamp(28px,5vw,64px)] pb-[clamp(48px,7vw,88px)]",
        none: "",
      },
    },
    defaultVariants: {
      width: "default",
      spacing: "default",
    },
  }
);

export function PageShell({
  "aria-label": ariaLabel = "Main content",
  className,
  width,
  spacing,
  ...props
}: React.ComponentProps<"main"> & VariantProps<typeof pageShellVariants>) {
  return (
    <main
      aria-label={ariaLabel}
      data-slot="page-shell"
      className={cn(pageShellVariants({ width, spacing }), className)}
      {...props}
    />
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  className,
  level = 1,
  ...props
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
  level?: 1 | 2;
} & Omit<React.ComponentProps<"header">, "children" | "title">) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <header
      data-slot="page-header"
      className={cn("mb-[clamp(40px,6vw,72px)] min-w-0 max-w-[920px]", className)}
      {...props}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Heading
        className={cn(
          "m-0 min-w-0 max-w-[920px] break-words text-balance",
          level === 1 ? "text-display" : "text-title"
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p className="mt-6 min-w-0 max-w-[62ch] break-words text-lead text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children}
    </header>
  );
}
