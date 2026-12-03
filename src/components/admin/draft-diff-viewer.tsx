"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import {
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { Button } from "@/components/ui/button";
import type { AdminChangesPayload } from "@/lib/admin-data";
import { adminFetch } from "@/lib/admin-fetch";

const FMT_TIME = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function DraftDiffViewer({
  initialChanges,
}: {
  initialChanges: AdminChangesPayload;
}) {
  const router = useRouter();
  const { applyRevisionUpdate, isPublishing, notify, publishLive, revision } =
    useAdminWorkspace();
  const [changes, setChanges] = React.useState(initialChanges);
  const [discarding, setDiscarding] = React.useState(false);

  async function handleDiscard() {
    setDiscarding(true);
    try {
      const result = await adminFetch<{
        draftRevision?: number;
        liveRevision?: number;
        hasUnpublished?: boolean;
        publishedAt?: string;
      }>("/api/admin/site-config/discard", {
        method: "POST",
      });
      if (!result.ok) {
        notify("error", result.error);
        return;
      }

      const data = result.data;
      applyRevisionUpdate({
        draftRevision: data.draftRevision,
        liveRevision: data.liveRevision,
        hasUnpublished: Boolean(data.hasUnpublished),
        publishedAt: data.publishedAt,
      });
      setChanges((prev) => ({
        ...prev,
        siteConfigDiffs: [],
        hasUnpublished: Boolean(data.hasUnpublished),
      }));
      notify("success", "Reset SiteConfig draftPayload back to live state.");
      router.refresh();
    } catch {
      notify("error", "Unexpected error resetting SiteConfig draft.");
    } finally {
      setDiscarding(false);
    }
  }

  async function handlePublishFromChanges() {
    const ok = await publishLive();
    if (ok) {
      setChanges((prev) => ({
        ...prev,
        siteConfigDiffs: [],
        pendingEntityChanges: [],
        hasUnpublished: false,
      }));
    }
  }

  const hasDiffs =
    changes.siteConfigDiffs.length > 0 ||
    changes.pendingEntityChanges.length > 0 ||
    revision.hasUnpublished;

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="RELEASE · DRAFT VS LIVE"
        title="Review Unpublished Changes"
        description="Inspect exact field-level differences between SiteConfig draftPayload and livePayload alongside relational edits recorded since the last publish."
        actions={
          <>
            {changes.siteConfigDiffs.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={discarding}
                onClick={() => void handleDiscard()}
                className="font-mono text-xs"
              >
                {discarding ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="size-3.5" />
                )}
                <span>
                  {discarding ? "Resetting..." : "Discard draft changes"}
                </span>
              </Button>
            )}

            <Button
              type="button"
              size="sm"
              disabled={isPublishing}
              onClick={() => void handlePublishFromChanges()}
              className="font-mono text-xs"
            >
              {isPublishing ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <ArrowUp className="size-3.5" />
              )}
              <span>
                {isPublishing ? "Publishing..." : "Publish changes live"}
              </span>
            </Button>
          </>
        }
      />

      {!hasDiffs ? (
        <AdminFrostedCard className="py-12 text-center">
          <CheckCircle2 className="mx-auto size-7 text-emerald-500" />
          <h2 className="mt-3 text-base font-semibold text-text-primary">
            Draft r{revision.draftRevision} is synced with Live r{revision.liveRevision}
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Last published {FMT_TIME.format(new Date(revision.publishedAt))} (GMT+6).
          </p>
        </AdminFrostedCard>
      ) : (
        <div className="space-y-6">
          {/* SiteConfig Side-by-Side Field Diffs */}
          <AdminFrostedCard>
            <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
              <div>
                <h2 className="text-sm font-semibold text-text-primary">
                  SiteConfig Field Differences ({changes.siteConfigDiffs.length})
                </h2>
                <p className="font-mono text-[11px] text-text-muted">
                  Public pages continue reading livePayload (r{revision.liveRevision}) until Publish.
                </p>
              </div>
            </div>

            {changes.siteConfigDiffs.length === 0 ? (
              <p className="py-4 text-xs text-text-muted">
                No field differences inside SiteConfig JSON payload.
              </p>
            ) : (
              <div className="space-y-3">
                {changes.siteConfigDiffs.map((diff) => (
                  <div
                    key={diff.field}
                    className="cms-nested p-4"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-primary-text uppercase">
                        {diff.section} · {diff.label}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {diff.field}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-sm border border-line bg-surface-solid/75 p-3">
                        <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                          Live (r{revision.liveRevision})
                        </div>
                        <div className="text-xs break-words text-ink-soft">
                          {diff.liveValue}
                        </div>
                      </div>

                      <div className="rounded-sm border border-primary-line bg-primary-soft p-3">
                        <div className="mb-1 font-mono text-[10px] text-primary-text uppercase">
                          Draft (r{revision.draftRevision})
                        </div>
                        <div className="text-xs break-words text-foreground">
                          {diff.draftValue}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminFrostedCard>

          {/* Pending Entity Edits Since Last Publish */}
          <AdminFrostedCard>
            <div className="mb-4 border-b border-border-subtle pb-3">
              <h2 className="text-sm font-semibold text-text-primary">
                Mutations Recorded Since Last Publish ({changes.pendingEntityChanges.length})
              </h2>
              <p className="font-mono text-[11px] text-text-muted">
                Clicking Publish flushes `revalidateTag(&quot;portfolio&quot;, &#123; expire: 0 &#125;)` across Vercel &amp; Edge Network.
              </p>
            </div>

            {changes.pendingEntityChanges.length === 0 ? (
              <p className="py-4 text-xs text-text-muted">
                No additional entity mutations pending cache invalidation.
              </p>
            ) : (
              <div className="divide-y divide-border-subtle">
                {changes.pendingEntityChanges.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <span className="mr-2 rounded-xs border border-line bg-(--cms-well) px-2 py-0.5 font-mono text-[10px] text-foreground">
                        {entry.action}
                      </span>
                      <span className="text-xs font-medium text-text-primary">
                        {entry.target}
                      </span>
                      <div className="mt-0.5 text-xs text-text-secondary">
                        {entry.summary}
                      </div>
                    </div>

                    <span className="shrink-0 font-mono text-[11px] text-text-muted tabular-nums">
                      {FMT_TIME.format(new Date(entry.createdAt))}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </AdminFrostedCard>
        </div>
      )}
    </div>
  );
}
