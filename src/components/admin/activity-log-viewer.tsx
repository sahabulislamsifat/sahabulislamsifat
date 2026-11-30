"use client";

import * as React from "react";
import { Search } from "lucide-react";
import {
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface AdminActivityLogItem {
  id: string;
  action: string;
  target: string;
  summary: string;
  createdAt: string;
}

type ActivityFilter = "ALL" | "PUBLISH" | "DRAFT" | "ENTITIES" | "MEDIA_SECURITY";

const TIMESTAMP_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function matchesCategory(action: string, filter: ActivityFilter): boolean {
  switch (filter) {
    case "ALL":
      return true;
    case "PUBLISH":
      return action === "PUBLISH_LIVE";
    case "DRAFT":
      return action === "SAVE_DRAFT" || action === "DISCARD_DRAFT";
    case "ENTITIES":
      return (
        action.includes("PROJECT") ||
        action.includes("EXPERIENCE") ||
        action.includes("CAPABILITY") ||
        action.includes("STORY") ||
        action.includes("NOW") ||
        action.includes("LINK")
      );
    case "MEDIA_SECURITY":
      return action.includes("MEDIA") || action.includes("TOTP");
  }
}

export function ActivityLogViewer({
  initialLogs,
}: {
  initialLogs: AdminActivityLogItem[];
}) {
  const [filter, setFilter] = React.useState<ActivityFilter>("ALL");
  const [query, setQuery] = React.useState("");

  const filteredLogs = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialLogs.filter((entry) => {
      if (!matchesCategory(entry.action, filter)) return false;
      if (!q) return true;
      return `${entry.action} ${entry.target} ${entry.summary}`
        .toLowerCase()
        .includes(q);
    });
  }, [filter, initialLogs, query]);

  const filterTabs: Array<{ value: ActivityFilter; label: string }> = [
    { value: "ALL", label: "All Events" },
    { value: "PUBLISH", label: "Publish" },
    { value: "DRAFT", label: "Draft Saves" },
    { value: "ENTITIES", label: "Content Entities" },
    { value: "MEDIA_SECURITY", label: "Media & Security" },
  ];

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="RELEASE · AUDIT TRAIL"
        title="Control Plane Activity Log"
        description="Immutable chronological ledger of draft saves, media operations, entity edits, TOTP changes, and live releases."
      />

      <AdminFrostedCard className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {filterTabs.map((tab) => {
              const active = filter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setFilter(tab.value)}
                  className={cn(
                    "rounded-sm border px-2.5 py-1 font-mono text-xs transition-colors",
                    active
                      ? "border-accent bg-accent-soft text-text-primary"
                      : "border-border-subtle bg-subtle text-text-secondary hover:text-text-primary"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-text-muted" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter logs..."
              aria-label="Filter activity log entries"
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-sm border border-border-subtle">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-border-subtle bg-subtle font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
              <tr>
                <th className="px-3.5 py-2.5">Timestamp (GMT+6)</th>
                <th className="px-3.5 py-2.5">Action</th>
                <th className="px-3.5 py-2.5">Target</th>
                <th className="px-3.5 py-2.5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3.5 py-8 text-center font-mono text-xs text-text-muted"
                  >
                    No matching activity log entries.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((entry) => (
                  <tr
                    key={entry.id}
                    className="align-top transition-colors hover:bg-surface-hover"
                  >
                    <td className="px-3.5 py-2.5 font-mono whitespace-nowrap text-text-muted tabular-nums">
                      {TIMESTAMP_FMT.format(new Date(entry.createdAt))}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-sm border px-1.5 py-0.5 font-mono text-[10px]",
                          entry.action === "PUBLISH_LIVE"
                            ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-500"
                            : "border-border-subtle bg-subtle text-text-primary"
                        )}
                      >
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 font-medium whitespace-nowrap text-text-primary">
                      {entry.target}
                    </td>
                    <td className="px-3.5 py-2.5 text-text-secondary">
                      {entry.summary}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </AdminFrostedCard>
    </div>
  );
}
