"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { CopyEmailButton } from "@/components/shared/copy-email-button";
import { Button } from "@/components/ui/button";

export function ResumeToolbar({ email }: { email: string }) {
  return (
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border-subtle bg-surface p-3.5 shadow-card print:hidden">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-subtle px-3 py-1.5 font-mono text-xs text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary"
      >
        <ArrowLeft className="size-3.5 text-accent" />
        <span>Back to portfolio</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <CopyEmailButton
          email={email}
          label="Copy email"
          copiedLabel="Copied"
          size="sm"
          className="font-mono text-xs"
        />

        <Button
          type="button"
          size="sm"
          onClick={() => window.print()}
          className="font-mono text-xs"
        >
          <Printer className="size-3.5" />
          <span>Save as PDF</span>
        </Button>
      </div>
    </div>
  );
}
