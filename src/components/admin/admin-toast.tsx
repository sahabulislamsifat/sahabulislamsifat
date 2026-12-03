"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/providers/locale-provider";
import { getAdminCopy } from "@/lib/i18n/admin-copy";

export type AdminToastKind = "success" | "error" | "info";

export interface AdminToastItem {
  id: string;
  kind: AdminToastKind;
  message: string;
  title?: string;
}

export function AdminToastRegion({
  toasts,
  onDismiss,
}: {
  toasts: AdminToastItem[];
  onDismiss: (id: string) => void;
}) {
  const { locale } = useLocale();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label={getAdminCopy("Workspace notifications", locale)}
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const isError = toast.kind === "error";
        const isSuccess = toast.kind === "success";
        return (
          <div
            key={toast.id}
            role={isError ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex items-start gap-2.5 rounded-xs border px-3.5 py-3 shadow-lg backdrop-blur-md transition-all",
              isError &&
                "border-destructive/45 bg-surface-solid/95 text-foreground",
              isSuccess &&
                "border-success/45 bg-surface-solid/95 text-foreground",
              !isError &&
                !isSuccess &&
                "border-primary-line bg-surface-solid/95 text-foreground"
            )}
          >
            {isError ? (
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            ) : isSuccess ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
            ) : (
              <Info className="mt-0.5 size-4 shrink-0 text-primary-text" />
            )}

            <div className="min-w-0 flex-1 text-xs leading-relaxed">
              {toast.title ? (
                <div className="font-semibold text-foreground">{getAdminCopy(toast.title, locale)}</div>
              ) : null}
              <p className="m-0 text-ink-soft wrap-anywhere">{getAdminCopy(toast.message, locale)}</p>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label={getAdminCopy("Dismiss notification", locale)}
              className="rounded-xs p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
