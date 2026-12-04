"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";
const NUMBER_AT_START = /^(\s*\+?)([0-9০-৯][0-9০-৯,]*(?:\.[0-9০-৯]+)?)(.*)$/u;
const ANIMATION_DURATION_MS = 850;

function formatNumber(
  value: number,
  locale: string,
  fractionDigits: number
): string {
  return new Intl.NumberFormat(locale, {
    useGrouping: true,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

function parseNumericText(text: string, locale: string) {
  const match = NUMBER_AT_START.exec(text);
  if (!match) return null;

  const [, prefix, numericText, suffix] = match;
  const normalized = numericText
    .replace(/[০-৯]/gu, (digit) => String(BENGALI_DIGITS.indexOf(digit)))
    .replaceAll(",", "");
  const target = Number(normalized);
  if (!Number.isFinite(target) || target < 0) return null;

  const fractionDigits = numericText.split(".")[1]?.length ?? 0;
  return {
    prefix,
    suffix,
    target,
    fractionDigits,
    format: (value: number) =>
      `${prefix}${formatNumber(value, locale, fractionDigits)}${suffix}`,
  };
}

export function AnimatedNumber({
  value,
  locale = "en-US",
  prefix = "",
  suffix = "",
  className,
}: {
  value: number | string;
  locale?: string;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const formattedValue =
    typeof value === "number"
      ? `${prefix}${formatNumber(
          value,
          locale,
          Math.min(3, String(value).split(".")[1]?.length ?? 0)
        )}${suffix}`
      : value;
  const parsed = React.useMemo(
    () => parseNumericText(formattedValue, locale),
    [formattedValue, locale]
  );
  const elementRef = React.useRef<HTMLSpanElement>(null);
  const hasAnimatedRef = React.useRef(false);
  const [animation, setAnimation] = React.useState<{
    source: string;
    value: string;
  } | null>(null);
  const displayValue =
    animation?.source === formattedValue ? animation.value : formattedValue;

  React.useEffect(() => {
    if (!parsed || hasAnimatedRef.current) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      parsed.target === 0 ||
      typeof IntersectionObserver === "undefined"
    ) {
      hasAnimatedRef.current = true;
      return;
    }

    const element = elementRef.current;
    if (!element) return;

    let stopped = false;
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        hasAnimatedRef.current = true;

        let startedAt: number | null = null;
        const animate = (timestamp: number) => {
          if (stopped) return;
          startedAt ??= timestamp;
          const progress = Math.min(
            (timestamp - startedAt) / ANIMATION_DURATION_MS,
            1
          );
          const eased = 1 - Math.pow(1 - progress, 3);
          const scale = 10 ** parsed.fractionDigits;
          const current = Math.round(parsed.target * eased * scale) / scale;
          setAnimation({
            source: formattedValue,
            value: progress >= 1 ? formattedValue : parsed.format(current),
          });

          if (progress < 1) frame = window.requestAnimationFrame(animate);
        };

        frame = window.requestAnimationFrame(animate);
      },
      { threshold: 0.01 }
    );

    observer.observe(element);
    return () => {
      stopped = true;
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [formattedValue, parsed]);

  if (!parsed) {
    return <span className={className}>{formattedValue}</span>;
  }

  return (
    <span
      ref={elementRef}
      aria-live="off"
      className={cn(
        "inline-grid max-w-full align-baseline whitespace-nowrap tabular-nums",
        className
      )}
    >
      <span className="invisible col-start-1 row-start-1" aria-hidden="true">
        {formattedValue}
      </span>
      <span className="col-start-1 row-start-1">{displayValue}</span>
    </span>
  );
}
