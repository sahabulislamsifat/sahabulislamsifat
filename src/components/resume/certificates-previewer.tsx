"use client";

import * as React from "react";
import { Award, ExternalLink, Eye, FileText, X } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MonoLabel } from "@/components/ui/portfolio-primitives";
import {
  resolveCertificatePreviewMedia,
  type PublicCertificate,
} from "@/lib/certificates";
import { pickLocalizedText } from "@/lib/i18n/localize";
import { cn } from "@/lib/utils";

const CERT_CATEGORY_BN: Record<string, string> = {
  "Software & AI": "সফটওয়্যার ও এআই",
  Academic: "একাডেমিক",
  Certification: "সার্টিফিকেশন",
  Award: "সম্মাননা",
};

function formatCertCategory(category: string, isBn: boolean): string {
  if (!isBn) return category;
  return CERT_CATEGORY_BN[category] ?? category;
}

interface CertificatesPreviewerProps {
  certificates: PublicCertificate[];
  className?: string;
}

export function CertificatesPreviewer({
  certificates,
  className,
}: CertificatesPreviewerProps) {
  const { locale, messages } = useLocale();
  const [selectedCert, setSelectedCert] =
    React.useState<PublicCertificate | null>(null);

  if (certificates.length === 0) {
    return null;
  }

  const activePreview = selectedCert
    ? resolveCertificatePreviewMedia(selectedCert)
    : null;

  return (
    <section
      aria-labelledby="certificates-heading"
      data-slot="certificates-previewer"
      className={cn(
        "rounded-sm border border-line bg-surface-solid p-5 shadow-raised sm:p-6 print:border-neutral-300 print:p-4 print:shadow-none",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 print:border-neutral-300 print:pb-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Award
              className="size-3.5 shrink-0 text-primary-text"
              aria-hidden="true"
            />
            <MonoLabel tone="accent">{messages.certificates.eyebrow}</MonoLabel>
          </div>
          <h2
            id="certificates-heading"
            className="mt-1.5 mb-0 text-[1.15rem] font-semibold tracking-tight text-foreground print:text-[11.5pt] print:text-black"
          >
            {messages.certificates.heading}
          </h2>
          <p className="mt-1 mb-0 text-[13px] text-muted-foreground print:hidden">
            {messages.certificates.description}
          </p>
        </div>

        <MonoLabel tone="muted" data-numeric="">
          {certificates.length}
        </MonoLabel>
      </div>

      <ul className="m-0 grid list-none divide-y divide-line p-0 print:divide-neutral-200" data-reveal-stagger="">
        {certificates.map((cert) => {
          const title =
            locale === "bn" && cert.titleBn?.trim()
              ? cert.titleBn.trim()
              : cert.title;
          const preview = resolveCertificatePreviewMedia(cert);
          const canPreview = preview.kind !== "external-only";

          return (
            <li
              key={cert.id}
              data-interactive-surface=""
              data-reveal=""
              className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between print:flex-row print:items-center print:justify-between print:py-2"
            >
              <div className="flex min-w-0 items-start gap-3">
                {preview.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview.src}
                    alt={preview.alt}
                    className="size-11 shrink-0 rounded-xs object-cover print:hidden"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid size-11 shrink-0 place-items-center rounded-xs border border-line bg-surface-raised text-muted-foreground print:hidden"
                  >
                    <FileText className="size-4" />
                  </span>
                )}

                <div className="min-w-0">
                  <p className="m-0 text-[14px] font-medium text-foreground print:text-[10pt] print:text-black">
                    {title}
                  </p>
                  <p className="m-0 mt-0.5 font-mono text-[11px] text-muted-foreground print:text-[8.5pt] print:text-neutral-600">
                    {pickLocalizedText(locale, cert.issuer, cert.issuerBn)} ·{" "}
                    {pickLocalizedText(
                      locale,
                      cert.issuedLabel,
                      cert.issuedLabelBn
                    )}{" "}
                    · {formatCertCategory(cert.category, locale === "bn")}
                  </p>
                  {cert.summary || cert.summaryBn ? (
                    <p className="m-0 mt-1 text-[12.5px] leading-snug text-ink-soft print:text-[8.5pt] print:text-neutral-700">
                      {pickLocalizedText(
                        locale,
                        cert.summary ?? "",
                        cert.summaryBn
                      )}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
                {canPreview ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedCert(cert)}
                    className="min-h-11 gap-1.5 rounded-xs px-3 text-[12px]"
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                    <span>{messages.certificates.preview}</span>
                  </Button>
                ) : null}

                <a
                  href={cert.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-line bg-surface-raised px-3 font-mono text-[11.5px] font-medium text-primary-text no-underline transition-colors hover:border-line-strong hover:text-foreground"
                >
                  <span>{messages.certificates.openOriginalShort}</span>
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      <Dialog
        open={selectedCert !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedCert(null);
        }}
      >
        <DialogContent
          data-lenis-prevent=""
          showCloseButton={false}
          className="flex w-[min(92vw,880px)] max-w-[880px] max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-sm border border-line bg-surface-solid p-0 sm:max-w-[880px]"
        >
          {selectedCert ? (
            <>
              <DialogHeader className="shrink-0 flex-row items-center justify-between gap-3 border-b border-line px-4 py-3">
                <div className="min-w-0">
                  <DialogTitle className="line-clamp-2 text-sm font-semibold leading-snug text-foreground sm:text-base">
                    {locale === "bn" && selectedCert.titleBn?.trim()
                      ? selectedCert.titleBn.trim()
                      : selectedCert.title}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    {pickLocalizedText(
                      locale,
                      selectedCert.issuer,
                      selectedCert.issuerBn
                    )}{" "}
                    ·{" "}
                    {pickLocalizedText(
                      locale,
                      selectedCert.issuedLabel,
                      selectedCert.issuedLabelBn
                    )}{" "}
                    · {formatCertCategory(selectedCert.category, locale === "bn")}
                  </DialogDescription>
                </div>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={locale === "bn" ? "প্রিভিউ বন্ধ করুন" : "Close certificate preview"}
                    className="min-h-11 min-w-11 shrink-0 rounded-xs text-foreground"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </Button>
                </DialogClose>
              </DialogHeader>

              <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black/95">
                {activePreview?.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activePreview.src}
                    alt={activePreview.alt}
                    className="max-h-[64dvh] w-auto max-w-full object-contain"
                  />
                ) : activePreview?.kind === "drive-iframe" ? (
                  <iframe
                    src={activePreview.embedUrl}
                    title={pickLocalizedText(
                      locale,
                      selectedCert.title,
                      selectedCert.titleBn
                    )}
                    sandbox="allow-scripts allow-same-origin allow-popups"
                    className="h-[min(64dvh,560px)] w-full border-0 bg-background"
                    loading="lazy"
                  />
                ) : null}
              </div>

              <div className="flex shrink-0 flex-col items-stretch justify-between gap-2 border-t border-line px-4 py-3 md:flex-row md:items-center md:gap-3">
                <span className="min-w-0 font-mono text-[11px] text-muted-foreground [overflow-wrap:anywhere]">
                  {pickLocalizedText(
                    locale,
                    selectedCert.issuer,
                    selectedCert.issuerBn
                  )}{" "}·{" "}
                  {pickLocalizedText(locale, selectedCert.issuedLabel, selectedCert.issuedLabelBn)}
                </span>
                <a
                  href={selectedCert.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xs bg-primary px-3 font-mono text-[11px] font-medium text-primary-foreground no-underline transition-opacity hover:opacity-90"
                >
                  <span>{messages.certificates.viewOriginal}</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
