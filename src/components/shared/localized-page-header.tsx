"use client";

import * as React from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { PageHeader } from "@/components/ui/portfolio-primitives";

interface LocalizedPageHeaderProps {
  enEyebrow: string;
  bnEyebrow: string;
  enTitle: string;
  bnTitle: string;
  enDescription: string;
  bnDescription: string;
  children?: React.ReactNode;
}

export function LocalizedPageHeader({
  enEyebrow,
  bnEyebrow,
  enTitle,
  bnTitle,
  enDescription,
  bnDescription,
  children,
}: LocalizedPageHeaderProps) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <PageHeader
      eyebrow={isBn ? bnEyebrow : enEyebrow}
      title={isBn ? bnTitle : enTitle}
      description={isBn ? bnDescription : enDescription}
    >
      {children}
    </PageHeader>
  );
}
