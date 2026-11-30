import * as React from "react";
import { cn } from "@/lib/utils";

export function AdminFrostedCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-sm border p-5 shadow-card backdrop-blur-md",
        className
      )}
      style={{
        backgroundColor: "var(--admin-card-bg)",
        borderColor: "var(--admin-card-border)",
      }}
    >
      {children}
    </div>
  );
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
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
          {eyebrow}
        </p>
        <h1 className="text-2xl font-bold tracking-[-0.03em] text-text-primary sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-[65ch] text-sm leading-relaxed text-text-secondary">
          {description}
        </p>
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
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
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium tracking-tight text-text-primary"
      >
        {label}
      </label>
      {hint && (
        <span className="font-mono text-[10px] text-text-muted">{hint}</span>
      )}
    </div>
  );
}
