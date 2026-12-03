"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { BN_MESSAGES, EN_MESSAGES } from "@/lib/i18n/messages";

export function I18nWorkSlugText({
  field,
}: {
  field:
    | "backToWork"
    | "atAGlance"
    | "visitLive"
    | "viewSource"
    | "privateRepo";
}) {
  const { locale } = useLocale();
  const src = locale === "bn" ? BN_MESSAGES : EN_MESSAGES;

  switch (field) {
    case "backToWork":
      return <>{src.workPage.backToWork}</>;
    case "atAGlance":
      return <>{src.workPage.atAGlance}</>;
    case "visitLive":
      return <>{src.workShowcase.visitLive}</>;
    case "viewSource":
      return <>{src.workShowcase.viewSource}</>;
    case "privateRepo":
      return <>{src.workShowcase.privateRepo}</>;
  }
}
