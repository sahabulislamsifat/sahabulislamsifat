import type { TrafficRange } from "@/lib/admin-analytics";

export const ADMIN_RANGE_OPTIONS: Array<{ value: TrafficRange; label: string }> = [
  { value: "24h", label: "24 hours" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
];

export function formatAdminTimestamp(
  date: Date,
  locale: "en" | "bn" = "en"
): string {
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
    timeZone: "Asia/Dhaka",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatAdminBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatAdminRelativeTime(
  isoString: string,
  locale: "en" | "bn" = "en"
): string {
  const target = Date.parse(isoString);
  const formatter = new Intl.RelativeTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
    numeric: "auto",
  });
  if (Number.isNaN(target)) return formatter.format(0, "second");
  const diffSec = Math.max(0, Math.floor((Date.now() - target) / 1000));
  if (diffSec < 60) return formatter.format(-diffSec, "second");
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return formatter.format(-diffMin, "minute");
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return formatter.format(-diffHr, "hour");
  const diffDays = Math.floor(diffHr / 24);
  return formatter.format(-diffDays, "day");
}
