"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  ArrowUpRight,
  Loader2,
  Menu,
  Save,
  Search,
} from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { useCommandShortcutLabel } from "@/components/chrome/shortcut-key";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { getActiveAdminNavItem } from "@/lib/admin-navigation";
import { cn } from "@/lib/utils";

export function TopPublishBar({
  onOpenMobileSidebar,
  onOpenQuickSearch,
}: {
  onOpenMobileSidebar: () => void;
  onOpenQuickSearch: () => void;
}) {
  const pathname = usePathname();
  const shortcutLabel = useCommandShortcutLabel();
  const { messages } = useLocale();
  const activeItem = getActiveAdminNavItem(pathname);
  const {
    revision,
    canSave,
    isDirty,
    isSaving,
    isPublishing,
    triggerSave,
    publishLive,
  } = useAdminWorkspace();

  const breadcrumbSection = activeItem
    ? messages.admin.nav[activeItem.navKey]
    : messages.admin.nav.overview;

  return (
    <header className="relative z-30 min-w-0 max-w-full shrink-0">
      <div className="cms-glass flex min-h-[54px] flex-wrap items-center justify-between gap-2.5 rounded-sm border px-3 py-2 sm:flex-nowrap sm:px-4">
        {/* Left: Mobile Drawer Toggle + Clean Breadcrumb */}
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label={messages.admin.openMenu}
            className="inline-flex size-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-sm border border-line bg-surface-solid/85 text-foreground hover:border-line-strong sm:size-8 sm:min-h-8 sm:min-w-8 lg:hidden"
          >
            <Menu className="size-4" />
          </button>

          <nav
            aria-label={breadcrumbSection}
            className="flex min-w-0 items-center gap-1.5 text-xs"
          >
            <span className="truncate font-semibold tracking-[-0.015em] text-foreground">
              {breadcrumbSection}
            </span>
          </nav>

          {/* Compact Live/Draft Status Pill */}
          <Link
            href="/admin/changes"
            className={cn(
              "inline-flex min-w-0 max-w-full flex-wrap items-center gap-1.5 rounded-xs border px-2 py-0.5 font-mono text-[10.5px] transition-colors",
              revision.hasUnpublished
                ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300"
                : "border-success/35 bg-success/10 text-success"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                revision.hasUnpublished
                  ? "bg-amber-500"
                  : "bg-success"
              )}
            />
            <span className="min-w-0 whitespace-normal">
              {revision.hasUnpublished
                ? messages.admin.draftAhead
                : messages.admin.synced}
            </span>
            <span className="hidden text-muted-foreground tabular-nums md:inline">
              · r{revision.draftRevision}/r{revision.liveRevision}
            </span>
          </Link>
        </div>

        {/* Right: Single Primary View Live Site CTA + Quick Search + Contextual Save + Publish */}
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="top-bar-view-live-site"
            className="inline-flex h-10 min-h-10 min-w-0 items-center gap-1.5 rounded-xs border border-primary-line bg-primary-soft px-2.5 text-xs leading-none font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground sm:h-8 sm:min-h-8"
          >
            <span>{messages.admin.viewLiveSite}</span>
            <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onOpenQuickSearch}
            className="hidden h-8 items-center gap-2 rounded-xs border border-line bg-surface-solid/80 px-2.5 text-xs text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground md:inline-flex"
          >
            <Search className="size-3.5" />
            <span>{messages.admin.search}</span>
            <kbd className="rounded-xs border border-line bg-(--cms-well) px-1.5 py-0.5 font-mono text-[10px] text-ink-soft">
              {shortcutLabel}
            </kbd>
          </button>

          {canSave ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!isDirty || isSaving}
              onClick={() => void triggerSave()}
              className="h-10 min-h-10 rounded-xs px-2.5 font-mono text-xs leading-none sm:h-8 sm:min-h-8"
            >
              {isSaving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              <span>
                {isSaving ? messages.admin.saving : messages.admin.save}
              </span>
            </Button>
          ) : null}

          <Button
            type="button"
            size="sm"
            disabled={isPublishing}
            onClick={() => void publishLive()}
            className="h-10 min-h-10 rounded-xs px-3 font-mono text-xs leading-none sm:h-8 sm:min-h-8"
          >
            {isPublishing ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <ArrowUp className="size-3.5" />
            )}
            <span>
              {isPublishing ? messages.admin.publishing : messages.admin.publish}
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}
