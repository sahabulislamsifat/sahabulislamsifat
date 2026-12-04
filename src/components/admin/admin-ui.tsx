"use client";

import * as React from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
import { cn } from "@/lib/utils";

export const ADMIN_SELECT_CLASS =
  "h-11 min-h-11 w-full min-w-0 rounded-sm border border-input bg-surface-solid px-3 text-base text-foreground transition-[border-color,box-shadow,background-color] duration-200 outline-hidden focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-[color-mix(in_srgb,var(--theme-focus)_22%,transparent)] disabled:pointer-events-none disabled:opacity-50 sm:text-sm";

export function AdminCopyText({ children }: { children: string }) {
  const { locale } = useLocale();
  return <>{getAdminCopy(children, locale)}</>;
}

export function AdminFrostedCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("cms-panel min-w-0 p-5 sm:p-6", className)}
    >
      {children}
    </section>
  );
}

export function AdminNestedWell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("cms-nested min-w-0 p-4", className)}>{children}</div>;
}

export function AdminWorkspaceHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  const { locale } = useLocale();
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {getAdminCopy(eyebrow, locale)}
        </p>
        <h1 className="text-headline text-foreground">
          {getAdminCopy(title, locale)}
        </h1>
        <p className="max-w-[65ch] text-sm leading-relaxed text-muted-foreground">
          {getAdminCopy(description, locale)}
        </p>
      </div>

      {actions ? (
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}

export function AdminFieldLabel({
  htmlFor,
  label,
  hint,
}: {
  htmlFor?: string;
  label: string;
  hint?: string;
}) {
  const { locale } = useLocale();
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium tracking-tight text-foreground"
      >
        {getAdminCopy(label, locale)}
      </label>
      {hint ? (
        <span className="font-mono text-[10.5px] text-muted-foreground">
          {getAdminCopy(hint, locale)}
        </span>
      ) : null}
    </div>
  );
}
