import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getNowPageData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Now",
    description: `What ${siteConfig.identity.fullName} is actively building, exploring, and practicing right now.`,
    path: "/now",
    siteConfig,
    siteUrl,
  });
}

const NOW_BUCKET_ORDER = ["Building", "Exploring", "Growing"] as const;

const MONTH_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  year: "numeric",
});

function formatSnapshotDate(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "Nov 2026";
  }
  return MONTH_FORMATTER.format(parsed);
}

export default async function NowPage() {
  const { siteConfig, publishedAt, entries } = await getNowPageData();
  const latestIso = entries[0]?.updatedAt ?? publishedAt;

  return (
    <main className="mx-auto max-w-[1160px] px-5 pt-12 pb-24 sm:px-8 lg:pt-16 lg:pb-28">
      <header className="mb-12 max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
            NOW · HOW I GROW
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2.5 py-0.5 font-mono text-[11px] text-text-secondary">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-emerald-500"
            />
            <span>Snapshot · {formatSnapshotDate(latestIso)}</span>
          </span>
        </div>

        <h1 className="text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.06] font-bold tracking-[-0.04em] text-text-primary">
          What I am building, exploring, and practicing right now.
        </h1>

        <p className="max-w-[62ch] text-[15.5px] leading-[1.65] text-text-secondary sm:text-[16.5px]">
          {siteConfig.identity.philosophy}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {NOW_BUCKET_ORDER.map((bucket, index) => {
          const bucketEntries = entries.filter(
            (entry) => entry.bucket.toLowerCase() === bucket.toLowerCase()
          );

          return (
            <section
              key={bucket}
              aria-labelledby={`now-bucket-${bucket.toLowerCase()}`}
              className="flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-6 shadow-card"
            >
              <div>
                <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase tabular-nums">
                    0{index + 1} · {bucket}
                  </span>
                  <span className="font-mono text-[10px] text-text-muted tabular-nums">
                    {bucketEntries.length} focus
                  </span>
                </div>

                <h2
                  id={`now-bucket-${bucket.toLowerCase()}`}
                  className="sr-only"
                >
                  {bucket}
                </h2>

                <div className="mt-5 space-y-5">
                  {bucketEntries.map((item) => (
                    <div key={item.title} className="space-y-2">
                      <h3 className="text-lg font-semibold tracking-tight text-text-primary">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-text-secondary">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-border-subtle pt-4 font-mono text-[11px] text-text-muted">
                Updated {formatSnapshotDate(bucketEntries[0]?.updatedAt ?? latestIso)}
              </div>
            </section>
          );
        })}
      </div>

      {/* Navigation Footer Row */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border-subtle bg-surface p-5 shadow-card">
        <p className="text-sm text-text-secondary">
          Want the full context behind these builds? Explore selected work or
          read my story.
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/work"
            className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong bg-subtle px-3.5 py-2 text-xs font-medium text-text-primary transition-colors hover:border-accent hover:bg-surface-hover"
          >
            <span>Explore Work</span>
            <ArrowRight className="size-3.5 text-accent" />
          </Link>

          <Link
            href="/story"
            className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-3.5 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary"
          >
            <span>Read Story</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </main>
  );
}
