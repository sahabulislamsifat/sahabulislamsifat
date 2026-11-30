"use client";

import * as React from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { DhakaClock } from "@/components/chrome/dhaka-clock";
import type { ChromeProfileLinkSummary } from "@/lib/chrome-data";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface ContactSplitCardProps {
  contact: SiteConfigPayload["contact"];
  profileLinks: ChromeProfileLinkSummary[];
}

export function ContactSplitCard({
  contact,
  profileLinks,
}: ContactSplitCardProps) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      // Clipboard API requires secure context / user gesture
    }
  }

  const github =
    profileLinks.find((l) => l.iconKey === "github")?.url ??
    "https://github.com/sahabulislamsifat";
  const linkedin =
    profileLinks.find((l) => l.iconKey === "linkedin")?.url ??
    "https://linkedin.com/in/sahabulislamsifat";
  const facebook =
    profileLinks.find((l) => l.iconKey === "facebook")?.url ??
    "https://facebook.com/sahabulislamsifat";

  const reachRows = [
    {
      label: "Open in your mail app",
      href: `mailto:${contact.email}`,
      external: false,
    },
    { label: "GitHub", href: github, external: true },
    { label: "LinkedIn", href: linkedin, external: true },
    { label: "Facebook", href: facebook, external: true },
  ];

  return (
    <section
      aria-labelledby="contact-heading"
      className="border-t border-border-subtle pt-20 pb-24 lg:pt-28 lg:pb-28"
    >
      <div className="grid grid-cols-1 overflow-hidden rounded-sm border border-border-subtle bg-surface shadow-card lg:grid-cols-12">
        {/* Left: Copy Email CTA */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="space-y-3">
            <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
              04 · CONTACT
            </p>
            <h2
              id="contact-heading"
              className="text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-bold tracking-[-0.035em] text-text-primary"
            >
              What are you building?
            </h2>
            <p className="max-w-[54ch] text-sm leading-relaxed text-text-secondary sm:text-base">
              Whether it is a full-stack web product, an interactive 3D
              experience, or a system needing clean architecture from UI to
              database—I am glad to talk through it.
            </p>
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={handleCopy}
              className={cn(
                "group flex w-full items-center justify-between gap-4 rounded-sm px-5 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                "bg-accent text-accent-fg hover:bg-accent/90"
              )}
            >
              <div className="min-w-0">
                <div className="truncate font-mono text-sm font-semibold sm:text-base">
                  {contact.email}
                </div>
                <div className="mt-1 font-mono text-[10px] tracking-[0.14em] uppercase opacity-80">
                  {copied ? "COPIED TO CLIPBOARD" : "PRESS TO COPY"}
                </div>
              </div>

              <span className="flex size-9 shrink-0 items-center justify-center rounded-sm border border-current/20 bg-black/10">
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Dhaka Time, Availability, Verified Profiles */}
        <div className="flex flex-col justify-between gap-6 border-t border-border-subtle bg-subtle/60 p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:p-10">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                Dhaka Time
              </p>
              <DhakaClock className="mt-1.5 block text-sm text-text-primary" />
            </div>

            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                Availability
              </p>
              <div className="mt-1.5 inline-flex items-center gap-2 text-sm font-medium text-text-primary">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-emerald-500"
                />
                <span>Open to thoughtful collaborations</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border-subtle pt-5">
            <p className="mb-3 font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
              Or reach me
            </p>
            <ul className="space-y-1.5">
              {reachRows.map((row) => (
                <li key={row.label}>
                  <a
                    href={row.href}
                    target={row.external ? "_blank" : undefined}
                    rel={row.external ? "noopener noreferrer" : undefined}
                    className="flex items-center justify-between rounded-sm border border-transparent px-2.5 py-2 text-sm text-text-secondary transition-colors hover:border-border-subtle hover:bg-surface hover:text-text-primary"
                  >
                    <span className="flex items-center gap-2">
                      {!row.external && (
                        <Mail className="size-3.5 text-accent" />
                      )}
                      <span>{row.label}</span>
                    </span>
                    <ArrowUpRight className="size-3.5 text-text-muted" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
