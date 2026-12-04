"use client";

import * as React from "react";
import { Search } from "lucide-react";
import {
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/components/providers/locale-provider";
import { cn } from "@/lib/utils";

export interface AdminActivityLogItem {
  id: string;
  action: string;
  target: string;
  summary: string;
  createdAt: string;
}

type ActivityFilter = "ALL" | "PUBLISH" | "DRAFT" | "ENTITIES" | "MEDIA_SECURITY";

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
        action.includes("LINK") ||
        action.includes("NOTE") ||
        action.includes("CERTIFICATE") ||
        action.includes("VIDEO") ||
        action.includes("SKILL")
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
  const { locale, messages } = useLocale();
  const text = messages.admin.activity;
  const timestampFormatter = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }),
    [locale]
  );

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
    { value: "ALL", label: text.allEvents },
    { value: "PUBLISH", label: text.publish },
    { value: "DRAFT", label: text.draftSaves },
    { value: "ENTITIES", label: text.contentEntities },
    { value: "MEDIA_SECURITY", label: text.mediaSecurity },
  ];

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow={text.eyebrow}
        title={text.title}
        description={text.description}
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
                    "h-8 rounded-xs border px-3 font-mono text-xs leading-none transition-colors",
                    active
                      ? "border-primary-line bg-primary-soft text-foreground"
                      : "border-line bg-(--cms-well) text-ink-soft hover:text-foreground"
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
              placeholder={text.searchPlaceholder}
              aria-label={text.searchLabel}
              className="h-11 min-h-11 pl-8 text-base sm:text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-sm border border-line bg-(--cms-well)">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-border-subtle bg-subtle font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
              <tr>
                <th className="px-3.5 py-2.5">{text.timestamp}</th>
                <th className="px-3.5 py-2.5">{text.action}</th>
                <th className="px-3.5 py-2.5">{text.target}</th>
                <th className="px-3.5 py-2.5">{text.summary}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3.5 py-8 text-center font-mono text-xs text-text-muted"
                  >
                    {text.noResults}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((entry) => (
                  <tr
                    key={entry.id}
                    className="align-top transition-colors hover:bg-surface-hover"
                  >
                    <td className="px-3.5 py-2.5 font-mono whitespace-nowrap text-text-muted tabular-nums">
                      {timestampFormatter.format(new Date(entry.createdAt))}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-xs border px-2 py-0.5 font-mono text-[10px]",
                          entry.action === "PUBLISH_LIVE"
                            ? "border-success/40 bg-success/12 text-success"
                            : "border-line bg-surface-solid text-foreground"
                        )}
                      >
                        {text.actionLabels[entry.action as keyof typeof text.actionLabels] ??
                          entry.action.replaceAll("_", " ")}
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
