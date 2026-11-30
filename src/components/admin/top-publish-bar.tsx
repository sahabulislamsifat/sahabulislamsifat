"use client";

import * as React from "react";
import {
  ArrowUp,
  Check,
  Menu,
  Save,
  Search,
  X,
} from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { useCommandShortcutLabel } from "@/components/chrome/shortcut-key";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TopPublishBar({
  onOpenMobileSidebar,
  onOpenQuickSearch,
}: {
  onOpenMobileSidebar: () => void;
  onOpenQuickSearch: () => void;
}) {
  const shortcutLabel = useCommandShortcutLabel();
  const {
    revision,
    canSave,
    isDirty,
    isSaving,
    isPublishing,
    toast,
    dismissToast,
    triggerSave,
    publishLive,
  } = useAdminWorkspace();

  return (
    <div className="sticky top-0 z-30 px-4 pt-3 sm:px-6 lg:px-8">
      <div
        className="flex h-[52px] items-center justify-between gap-2 rounded-sm border px-3 shadow-card backdrop-blur-xl sm:px-4"
        style={{
          backgroundColor: "var(--admin-card-bg)",
          borderColor: "var(--admin-card-border)",
        }}
      >
        {/* Left: Revision Markers & Sync Status Pill */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open admin sidebar"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm border border-border-subtle bg-surface text-text-secondary hover:text-text-primary lg:hidden"
          >
            <Menu className="size-4" />
          </button>

          <span className="font-mono text-xs font-medium text-text-primary tabular-nums">
            Draft r{revision.draftRevision}
          </span>

          {revision.hasUnpublished ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-amber-500">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-amber-500"
              />
              <span>Unpublished</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-500">
              <Check className="size-3" />
              <span>Synced</span>
            </span>
          )}

          <span className="hidden font-mono text-xs text-text-muted tabular-nums sm:inline">
            Live r{revision.liveRevision}
          </span>
        </div>

        {/* Right: Traffic Today, Quick Search, Save, ↑ Publish */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span
            title="Anonymous page views recorded today (Dhaka time)"
            className="hidden items-center gap-1.5 rounded-full border border-border-subtle bg-surface/80 px-2.5 py-1 font-mono text-[11px] text-text-secondary tabular-nums md:inline-flex"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-emerald-500"
            />
            <span>{revision.hitsToday} today</span>
          </span>

          <button
            type="button"
            onClick={onOpenQuickSearch}
            aria-label={`Search Control Plane (${shortcutLabel})`}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="font-mono text-[10px] text-text-muted">
              {shortcutLabel}
            </kbd>
          </button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!canSave || !isDirty || isSaving}
            onClick={() => void triggerSave()}
            className="h-8 font-mono text-xs"
          >
            <Save className="size-3.5" />
            <span className="hidden sm:inline">
              {isSaving ? "Saving..." : "Save"}
            </span>
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={isPublishing}
            onClick={() => void publishLive()}
            className={cn(
              "h-8 font-mono text-xs",
              revision.hasUnpublished && "shadow-xs"
            )}
          >
            <ArrowUp className="size-3.5" />
            <span>{isPublishing ? "Publishing..." : "Publish"}</span>
          </Button>
        </div>
      </div>

      {/* Transient Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mt-2 flex items-center justify-between gap-3 rounded-sm border px-3.5 py-2 text-xs font-medium shadow-card backdrop-blur-md",
            toast.type === "error"
              ? "border-destructive/40 bg-destructive/15 text-destructive"
              : "border-emerald-500/40 bg-surface text-text-primary"
          )}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="rounded-sm p-0.5 text-text-muted hover:text-text-primary"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
