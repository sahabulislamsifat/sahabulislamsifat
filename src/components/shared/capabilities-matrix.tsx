import { Badge } from "@/components/ui/badge";
import type { ChromeCapabilitySummary } from "@/lib/chrome-data";
import { SKILL_TIER_META, SKILL_TIER_ORDER } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

interface CapabilitiesMatrixProps {
  capabilities: ChromeCapabilitySummary[];
  compact?: boolean;
  className?: string;
}

export function CapabilitiesMatrix({
  capabilities,
  compact = false,
  className,
}: CapabilitiesMatrixProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4",
        compact ? "md:grid-cols-3" : "lg:grid-cols-3",
        className
      )}
    >
      {SKILL_TIER_ORDER.map((tierKey) => {
        const meta = SKILL_TIER_META[tierKey];
        const items = capabilities.filter((item) => item.tier === tierKey);

        return (
          <div
            key={tierKey}
            className="print-avoid-break flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-5 shadow-card print:shadow-none"
          >
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
                <span className="font-mono text-[11px] tracking-[0.12em] text-text-muted uppercase">
                  {meta.index} · TIER
                </span>
                <span className="font-mono text-[11px] text-accent tabular-nums">
                  {items.length} items
                </span>
              </div>

              <h3 className="mt-3 text-base font-semibold tracking-tight text-text-primary">
                {meta.title}
              </h3>

              {!compact && (
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {meta.subtitle}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-1.5">
                {items.map((item) => (
                  <Badge
                    key={`${tierKey}-${item.name}`}
                    variant="secondary"
                    className="rounded-sm font-mono text-[11px]"
                  >
                    {item.name}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
