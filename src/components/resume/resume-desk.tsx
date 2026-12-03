"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Printer } from "lucide-react";
import { usePointerTilt } from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { buttonVariants } from "@/components/ui/button";
import { CopyButton, MonoLabel } from "@/components/ui/portfolio-primitives";
import { cn } from "@/lib/utils";

interface ResumeDeskShellProps {
  email: string;
  children: React.ReactNode;
}

/**
 * Floating layered A4 paper desk with pointer tilt, print-lift hover state,
 * and floating screen-only action controls matching `the external design reference`.
 */
export function ResumeDeskShell({ email, children }: ResumeDeskShellProps) {
  const { locale, messages } = useLocale();
  const [printing, setPrinting] = React.useState(false);
  const tilt = usePointerTilt<HTMLDivElement>();

  return (
    <div className="space-y-6">
      <div
        data-slot="resume-actions"
        data-reveal=""
        className="no-print flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
          >
            {messages.nav.home}
          </Link>
          <span
            aria-hidden="true"
            className="font-mono text-[11px] text-muted-foreground/50"
          >
            /
          </span>
          <MonoLabel tone="accent">{messages.nav.resume}</MonoLabel>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPrinting(false);
              window.print();
            }}
            onMouseEnter={() => setPrinting(true)}
            onMouseLeave={() => setPrinting(false)}
            onFocus={() => setPrinting(true)}
            onBlur={() => setPrinting(false)}
            className={cn(buttonVariants({ variant: "ink", size: "sm" }))}
          >
            <Printer className="size-3.5" aria-hidden="true" />
            <span>{messages.resumePage.savePdf}</span>
          </button>

          <CopyButton
            value={email}
            label={messages.linksPage.copyEmail}
            copiedLabel={messages.hero.copiedEmail}
            announcement={messages.contact.copied}
            variant="outline"
            size="sm"
          />

          <Link
            href="/work"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            <span>{locale === "bn" ? "প্রজেক্ট দেখুন" : "View work"}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div
        data-slot="resume-desk"
        data-printing={printing ? "" : undefined}
        className="relative"
        {...tilt}
      >
        <div aria-hidden="true" data-sheet="3" />
        <div aria-hidden="true" data-sheet="2" />
        <article
          data-slot="resume-sheet"
          aria-label="Sahabul Islam Sifat Curriculum Vitae"
          className="relative overflow-hidden print:overflow-visible"
        >
          <div aria-hidden="true" data-sheet-light="" />
          {children}
        </article>
      </div>
    </div>
  );
}
