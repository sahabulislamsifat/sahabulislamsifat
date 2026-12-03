"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  useHydrated,
  useMediaQuery,
  useOffscreenPause,
  usePointerFine,
  usePrefersReducedMotion,
} from "@/components/ui/portfolio-primitives";
import { cn } from "@/lib/utils";

export {
  useHydrated,
  useMediaQuery,
  useOffscreenPause,
  usePointerFine,
  usePrefersReducedMotion,
};

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function isInViewport(element: Element, bottomInset = 0): boolean {
  const rect = element.getBoundingClientRect();
  const height = window.innerHeight || document.documentElement.clientHeight;
  return rect.top < height - bottomInset && rect.bottom > 0;
}

export function useOnScreen(
  ref: React.RefObject<Element | null>,
  rootMargin = "80px"
): boolean {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(timer);
    }

    let intersecting = false;
    const apply = () =>
      setVisible(intersecting && document.visibilityState === "visible");

    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry?.isIntersecting ?? false;
        apply();
      },
      { rootMargin }
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", apply);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", apply);
    };
  }, [ref, rootMargin]);

  return visible;
}

export function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true }
    );
  });
}

export function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function useEnterViewportOnce(
  ref: React.RefObject<Element | null>,
  onEnter: (wasVisibleOnMount: boolean) => void | (() => void),
  options: { rootMargin?: string; threshold?: number } = {}
) {
  const { rootMargin = "0px 0px -8% 0px", threshold = 0.01 } = options;

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const cleanup = onEnter(true);
      return typeof cleanup === "function" ? cleanup : undefined;
    }

    let cleanup: void | (() => void);
    if (isInViewport(element)) {
      cleanup = onEnter(true);
      return typeof cleanup === "function" ? cleanup : undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        cleanup = onEnter(false);
      },
      { rootMargin, threshold }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (typeof cleanup === "function") cleanup();
    };
    // onEnter is read once per mount to mirror the external design reference entrance hooks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, rootMargin, threshold]);
}

export interface ParsedCount {
  prefix: string;
  value: number;
  decimals: number;
  grouped: boolean;
  suffix: string;
}

export function parseCount(text: string): ParsedCount | null {
  const match = /^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/u.exec(text);
  if (!match) return null;
  const [, prefix = "", digits = "", suffix = ""] = match;
  const value = Number(digits.replaceAll(",", ""));
  if (!Number.isFinite(value)) return null;
  return {
    prefix,
    value,
    decimals: digits.includes(".") ? (digits.split(".")[1]?.length ?? 0) : 0,
    grouped: digits.includes(","),
    suffix,
  };
}

export function formatCount(parsed: ParsedCount, current: number): string {
  const number = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: parsed.decimals,
    maximumFractionDigits: parsed.decimals,
    useGrouping: parsed.grouped,
  }).format(current);
  return `${parsed.prefix}${number}${parsed.suffix}`;
}

function setText(element: HTMLElement, text: string) {
  const node = element.firstChild;
  if (node && node.nodeType === Node.TEXT_NODE) node.nodeValue = text;
  else element.textContent = text;
}

export function CountUp({
  value,
  duration = 1.4,
  className,
}: {
  value: string;
  duration?: number;
  className?: string;
}) {
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const liveRef = React.useRef<HTMLSpanElement>(null);
  const parsed = parseCount(value);

  useEnterViewportOnce(rootRef, (wasVisibleOnMount) => {
    const live = liveRef.current;
    if (!parsed || !live || wasVisibleOnMount || prefersReducedMotion()) return;
    setText(live, formatCount(parsed, 0));
    const controls = animate(0, parsed.value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setText(
          live,
          formatCount(parsed, parsed.decimals ? latest : Math.round(latest))
        );
      },
      onComplete: () => {
        setText(live, value);
      },
    });
    return () => {
      controls.stop();
      setText(live, value);
    };
  });

  return (
    <span
      ref={rootRef}
      data-slot="count-up"
      className={cn("inline-grid tabular-nums", className)}
    >
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {value}
      </span>
      <span
        ref={liveRef}
        aria-hidden="true"
        className="col-start-1 row-start-1"
      >
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

export function Magnetic({
  children,
  strength = 0.28,
  max = 8,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  max?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion() === true;
  const rectRef = React.useRef<DOMRect | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.5 });
  const clamp = (value: number) => Math.max(-max, Math.min(max, value));

  return (
    <motion.span
      data-slot="magnetic"
      className={cn("inline-flex max-w-full", className)}
      style={{ x: springX, y: springY }}
      onPointerEnter={(event) => {
        rectRef.current = event.currentTarget.getBoundingClientRect();
      }}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType !== "mouse") return;
        const rect =
          rectRef.current ?? event.currentTarget.getBoundingClientRect();
        x.set(clamp((event.clientX - (rect.left + rect.width / 2)) * strength));
        y.set(
          clamp((event.clientY - (rect.top + rect.height / 2)) * strength)
        );
      }}
      onPointerLeave={() => {
        rectRef.current = null;
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

export function useSpotlight<T extends HTMLElement = HTMLElement>(
  options: {
    size?: number;
    onPointerMove?: (event: React.PointerEvent<T>) => void;
    onPointerLeave?: (event: React.PointerEvent<T>) => void;
  } = {}
) {
  const { size, onPointerMove, onPointerLeave } = options;
  return {
    "data-spotlight": "",
    style: size
      ? ({ "--spotlight-size": `${size}px` } as React.CSSProperties)
      : undefined,
    onPointerMove(event: React.PointerEvent<T>) {
      onPointerMove?.(event);
      if (event.pointerType !== "mouse") return;
      const element = event.currentTarget;
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      element.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
      if (!element.hasAttribute("data-spotlight-active")) {
        element.setAttribute("data-spotlight-active", "");
      }
    },
    onPointerLeave(event: React.PointerEvent<T>) {
      onPointerLeave?.(event);
      event.currentTarget.removeAttribute("data-spotlight-active");
    },
  };
}

export type RevealTag =
  | "div"
  | "section"
  | "article"
  | "aside"
  | "header"
  | "footer"
  | "figure"
  | "li"
  | "ul"
  | "ol"
  | "p"
  | "span";

function useRevealAttribute(
  attribute: "data-reveal" | "data-stagger",
  elementRef: React.RefObject<HTMLElement | null>,
  prepare?: (element: HTMLElement) => void
) {
  React.useEffect(() => {
    const element = elementRef.current;
    if (
      !element ||
      prefersReducedMotion() ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }
    if (isInViewport(element, window.innerHeight * 0.06)) return;
    prepare?.(element);
    element.setAttribute(attribute, "pending");
    const revealOnFocus = () => {
      element.removeAttribute(attribute);
      observer.disconnect();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.setAttribute(attribute, "in");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
    );
    observer.observe(element);
    element.addEventListener("focusin", revealOnFocus);
    return () => {
      observer.disconnect();
      element.removeEventListener("focusin", revealOnFocus);
      if (element.getAttribute(attribute) === "pending") {
        element.removeAttribute(attribute);
      }
    };
  }, [attribute, elementRef, prepare]);
}

export function Reveal({
  as = "div",
  delay = 0,
  y,
  style,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  as?: RevealTag;
  delay?: number;
  y?: number;
}) {
  const elementRef = React.useRef<HTMLElement | null>(null);
  useRevealAttribute("data-reveal", elementRef);
  const Tag = as as "div";
  return (
    <Tag
      ref={elementRef as React.Ref<HTMLDivElement>}
      style={
        {
          ...(delay ? { "--reveal-delay": `${delay}ms` } : null),
          ...(y !== undefined ? { "--reveal-y": `${y}px` } : null),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

type SpotlightCardProps = React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "article" | "section" | "li" | "figure" | "aside";
  variant?: "surface" | "tile" | "plain";
  size?: number;
  delegatedSpotlight?: boolean;
  ref?: React.Ref<HTMLElement>;
};

export function rollingDigits(value: number, pad = 2): number[] | null {
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < 0) {
    return null;
  }
  const width = Number.isFinite(pad) && pad > 0 ? Math.floor(pad) : 0;
  const raw = String(value);
  if (!/^\d+$/.test(raw)) return null;
  const text = raw.padStart(width, "0");
  return Array.from(text, (digit) => Number(digit));
}

const DIGIT_STRIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function RollingNumber({
  value,
  pad = 2,
  className,
}: {
  value: number;
  pad?: number;
  className?: string;
}) {
  const digits = rollingDigits(value, pad);
  if (!digits) {
    return (
      <span data-slot="rolling-number" className={className}>
        {String(value)}
      </span>
    );
  }
  const text = digits.join("");
  return (
    <span data-slot="rolling-number" className={cn("rolling-number", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="rolling-number__digits">
        {digits.map((digit, index) => (
          <span
            key={digits.length - 1 - index}
            className="rolling-number__col"
            style={{ "--d": digit } as React.CSSProperties}
          >
            <span className="rolling-number__strip">
              {DIGIT_STRIP.map((n) => (
                <span key={n} className="rolling-number__digit">
                  {n}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

export function useStuckAttribute(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const style = getComputedStyle(element);
      const top = Number.parseFloat(style.top);
      const stuck =
        style.position === "sticky" &&
        Number.isFinite(top) &&
        Math.abs(element.getBoundingClientRect().top - top) < 1 &&
        window.scrollY > 0;
      element.toggleAttribute("data-stuck", stuck);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref]);
}

export function usePointerTilt<T extends HTMLElement = HTMLElement>() {
  const frameRef = React.useRef(0);
  return {
    onPointerMove(event: React.PointerEvent<T>) {
      if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
      const element = event.currentTarget;
      const { clientX, clientY } = event;
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = window.requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        element.style.setProperty("--pt-x", (x - 0.5).toFixed(3));
        element.style.setProperty("--pt-y", (y - 0.5).toFixed(3));
        element.style.setProperty("--pt-lx", `${(x * 100).toFixed(1)}%`);
        element.style.setProperty("--pt-ly", `${(y * 100).toFixed(1)}%`);
        if (!element.hasAttribute("data-tilting")) {
          element.setAttribute("data-tilting", "");
        }
      });
    },
    onPointerLeave(event: React.PointerEvent<T>) {
      window.cancelAnimationFrame(frameRef.current);
      const element = event.currentTarget;
      element.removeAttribute("data-tilting");
      for (const name of ["--pt-x", "--pt-y", "--pt-lx", "--pt-ly"]) {
        element.style.removeProperty(name);
      }
    },
  };
}

export function Stagger({
  as = "div",
  delay = 0,
  y,
  step = 55,
  maxSteps = 10,
  style,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  as?: RevealTag;
  delay?: number;
  y?: number;
  step?: number;
  maxSteps?: number;
}) {
  const elementRef = React.useRef<HTMLElement | null>(null);
  const prepareStagger = React.useCallback(
    (element: HTMLElement) => {
      Array.from(element.children).forEach((child, index) => {
        (child as HTMLElement).style.setProperty(
          "--stagger-index",
          String(Math.min(index, maxSteps))
        );
      });
    },
    [maxSteps]
  );
  useRevealAttribute("data-stagger", elementRef, prepareStagger);
  const Tag = as as "div";
  return (
    <Tag
      ref={elementRef as React.Ref<HTMLDivElement>}
      style={
        {
          "--stagger-step": `${step}ms`,
          ...(delay ? { "--reveal-delay": `${delay}ms` } : null),
          ...(y !== undefined ? { "--reveal-y": `${y}px` } : null),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export function SpotlightCard({
  as = "div",
  variant = "surface",
  size,
  delegatedSpotlight = false,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ref,
  ...props
}: SpotlightCardProps) {
  const spotlight = useSpotlight<HTMLElement>({
    size,
    onPointerMove,
    onPointerLeave,
  });
  const Tag = as as "div";
  return (
    <Tag
      data-slot="spotlight-card"
      ref={ref as React.Ref<HTMLDivElement>}
      {...props}
      data-interactive-surface=""
      data-reveal=""
      data-spotlight={delegatedSpotlight ? undefined : ""}
      onPointerMove={delegatedSpotlight ? onPointerMove : spotlight.onPointerMove}
      onPointerLeave={delegatedSpotlight ? onPointerLeave : spotlight.onPointerLeave}
      style={{ ...spotlight.style, ...style }}
      className={cn(
        variant === "surface" &&
          "min-w-0 rounded-sm border border-line bg-surface-solid shadow-raised transition-[box-shadow,border-color] duration-300 ease-trace",
        variant === "tile" &&
          "min-w-0 rounded-sm border border-line bg-surface-solid shadow-raised transition-[box-shadow,border-color] duration-300 ease-trace",
        className
      )}
    />
  );
}
