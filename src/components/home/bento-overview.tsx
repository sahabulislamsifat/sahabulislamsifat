import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass, MapPin } from "lucide-react";
import { DhakaClock } from "@/components/chrome/dhaka-clock";
import { MiniTerminal } from "@/components/home/mini-terminal";
import { Badge } from "@/components/ui/badge";
import type { HomeData } from "@/lib/home-data";

interface BentoOverviewProps {
  data: HomeData;
}

export function BentoOverview({ data }: BentoOverviewProps) {
  const anticyber = data.projects.find((p) => p.slug === "anticyber");
  const flyWithSafety = data.experiences.find((e) =>
    e.organization.toLowerCase().includes("fly with safety")
  );
  const deSitudio = data.experiences.find((e) =>
    e.organization.toLowerCase().includes("desitudio")
  );

  return (
    <section
      aria-labelledby="at-a-glance-heading"
      className="border-t border-border-subtle py-20 lg:py-28"
    >
      <div className="mb-10 space-y-2">
        <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
          01 · AT A GLANCE
        </p>
        <h2
          id="at-a-glance-heading"
          className="text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.035em] text-text-primary"
        >
          Where things stand.
        </h2>
      </div>

      {/* Asymmetric 2x2 Bento Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Card A: Current Focus & Roles */}
        <div className="flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-6 shadow-card md:col-span-7">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
                Current Focus &amp; Roles
              </span>
              <Badge variant="status" className="font-mono text-[10px]">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-500"
                />
                <span>Active</span>
              </Badge>
            </div>

            <h3 className="text-xl font-semibold tracking-tight text-text-primary">
              Leading product engineering across travel and agency platforms.
            </h3>

            <p className="max-w-[62ch] text-sm leading-relaxed text-text-secondary">
              Currently building full-stack architecture as{" "}
              <strong className="font-medium text-text-primary">
                {flyWithSafety?.role ?? "Partner & Technical Development Lead"}
              </strong>{" "}
              at Fly With Safety and leading web design &amp; engineering at{" "}
              <strong className="font-medium text-text-primary">
                {deSitudio?.organization ?? "DeSitudio Agency"}
              </strong>
              —bridging intentional interfaces with type-safe TypeScript backends.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
            <Link
              href="/now"
              className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-subtle px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-border-strong hover:bg-surface-hover"
            >
              <span>What I&apos;m doing now</span>
              <ArrowRight className="size-3.5 text-accent" />
            </Link>

            <Link
              href="/story"
              className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              <span>Read my story</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* Card B: Base & Collaboration */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-sm border border-border-subtle bg-surface p-6 shadow-card md:col-span-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
                Base &amp; Timezone
              </span>
              <MapPin className="size-4 text-accent" />
            </div>

            <div>
              <h3 className="text-xl font-semibold tracking-tight text-text-primary">
                {data.siteConfig.identity.location}
              </h3>
              <DhakaClock className="mt-1 block text-text-secondary" />
            </div>
          </div>

          {/* Subtle Vector Arc Graphic */}
          <div
            aria-hidden="true"
            className="my-4 overflow-hidden rounded-sm border border-border-subtle bg-subtle p-3"
          >
            <svg
              viewBox="0 0 320 68"
              className="h-14 w-full text-accent"
              fill="none"
            >
              <line
                x1="12"
                y1="56"
                x2="308"
                y2="56"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
              <path
                d="M 28 56 Q 160 -4 292 56"
                stroke="currentColor"
                strokeOpacity="0.65"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle cx="28" cy="56" r="3.5" fill="currentColor" />
              <circle
                cx="292"
                cy="56"
                r="3.5"
                fill="currentColor"
                fillOpacity="0.45"
              />
              <text
                x="28"
                y="46"
                fill="currentColor"
                fontSize="9"
                fontFamily="monospace"
                opacity="0.8"
              >
                DAC · GMT+6
              </text>
              <text
                x="228"
                y="46"
                fill="currentColor"
                fontSize="9"
                fontFamily="monospace"
                opacity="0.65"
              >
                REMOTE READY
              </text>
            </svg>
          </div>

          <p className="text-xs leading-relaxed text-text-secondary">
            {data.siteConfig.contact.availabilityNote}
          </p>
        </div>

        {/* Card C: Interactive 3D Spotlight — Anticyber */}
        <div className="flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-6 shadow-card md:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
                Interactive 3D Spotlight
              </span>
              <span className="inline-flex items-center gap-1 rounded-sm border border-border-subtle bg-subtle px-2 py-0.5 font-mono text-[10px] text-accent">
                <Compass className="size-3" />
                <span>60fps WebGL</span>
              </span>
            </div>

            <div className="rounded-sm border border-border-subtle bg-[#07090d] p-4 text-[#f4f6fa]">
              <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-[#98a2b3]">
                <span>ANTICYBER · 360° ORBIT</span>
                <span>DRACO / WEBP GLB</span>
              </div>
              <svg
                viewBox="0 0 360 100"
                className="h-20 w-full"
                fill="none"
                aria-hidden="true"
              >
                <ellipse
                  cx="180"
                  cy="76"
                  rx="132"
                  ry="14"
                  stroke="#0ea5e9"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <path
                  d="M92 64 C118 32, 168 24, 212 40 L264 56 C276 60, 272 72, 254 72 L100 72 C88 72, 84 68, 92 64 Z"
                  stroke="#f4f6fa"
                  strokeOpacity="0.78"
                  strokeWidth="1.4"
                />
                <path
                  d="M126 52 L172 44 L214 54"
                  stroke="#0ea5e9"
                  strokeWidth="1.5"
                />
              </svg>
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]">
                {[
                  "EX-01 Solar Stride",
                  "EX-02 Amethyst",
                  "EX-03 Luminous",
                  "EX-04 Emerald",
                ].map((edition) => (
                  <span
                    key={edition}
                    className="rounded-sm border border-white/10 bg-white/5 px-1.5 py-0.5 text-[#98a2b3]"
                  >
                    {edition}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-base font-semibold tracking-tight text-text-primary">
                {anticyber?.title ?? "Anticyber"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                {anticyber?.tagline ??
                  "60fps interactive 3D sneaker showcase featuring four colorway editions, scroll choreography, and 360° orbit inspection."}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4 text-xs">
            <Link
              href="/work/anticyber"
              className="inline-flex items-center gap-1 font-medium text-text-primary transition-colors hover:text-accent"
            >
              <span>Case study</span>
              <ArrowRight className="size-3.5" />
            </Link>

            {anticyber?.liveUrl && (
              <a
                href={anticyber.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-text-secondary transition-colors hover:text-text-primary"
              >
                <span>Live</span>
                <ArrowUpRight className="size-3.5" />
              </a>
            )}

            {anticyber?.repoUrl && (
              <a
                href={anticyber.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-text-secondary transition-colors hover:text-text-primary"
              >
                <span>GitHub</span>
                <ArrowUpRight className="size-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Card D: Embedded MiniTerminal */}
        <MiniTerminal data={data} />
      </div>
    </section>
  );
}
