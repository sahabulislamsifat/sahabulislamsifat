"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DraftStack } from "@/components/notes/draft-stack";
import { useLocale } from "@/components/providers/locale-provider";
import { PageHeader } from "@/components/ui/portfolio-primitives";
import { pickLocalizedText } from "@/lib/i18n/localize";

const EXPLORE_WAYS = [
  {
    href: "/work",
    title: "Browse 10 production systems & case studies",
    titleBn: "১০টি প্রোডাকশন সিস্টেম ও কেস স্টাডি দেখুন",
    meta: "Production platforms, 4-section architecture breakdowns, and 3D WebGL work.",
    metaBn: "উল্লেখযোগ্য প্ল্যাটফর্ম, ৪-ধাপের আর্কিটেকচার বিশ্লেষণ ও থ্রিডি ওয়েব।",
  },
  {
    href: "/story",
    title: "Read the engineering story",
    titleBn: "ইঞ্জিনিয়ারিং গল্প ও শিক্ষাজীবন পড়ুন",
    meta: "A professional foundation in office operations, followed by full-stack development since 2024.",
    metaBn: "অফিস পরিচালনায় পেশাগত ভিত্তির পর ২০২৪ সাল থেকে ফুল-স্ট্যাক ডেভেলপমেন্টে পথচলা।",
  },
  {
    href: "/links",
    title: "Connect across verified channels",
    titleBn: "যাচাইকৃত মাধ্যমগুলোতে যোগাযোগ করুন",
    meta: "GitHub repositories, LinkedIn profile, Fly With Safety, DeSitudio, and direct inquiry.",
    metaBn: "গিটহাব, লিংকডইন, ফ্লাই উইথ সেফটি, ডেসিটিউডিও এবং সরাসরি ইমেইল।",
  },
] as const;

export function NotesEmpty({
  publishedCount,
  latestTitle,
  latestTitleBn,
}: {
  publishedCount: number;
  latestTitle?: string;
  latestTitleBn?: string | null;
}) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const formattedCount = new Intl.NumberFormat(isBn ? "bn-BD" : "en-US").format(
    publishedCount
  );

  return (
    <section
      aria-label="Engineering notes archive"
      className="fn-empty"
      data-reveal=""
    >
      <div className="min-w-0" data-reveal="">
        <PageHeader
          eyebrow={
            isBn
              ? `${messages.notesPage.eyebrow} · ${formattedCount}টি প্রকাশিত`
              : `${messages.notesPage.eyebrow} · ${formattedCount} published`
          }
          title={messages.notesPage.title}
          description={messages.notesPage.description}
          className="mb-8"
        />

        <ul className="fn-ways">
          {EXPLORE_WAYS.map((way) => (
            <li key={way.href}>
              <Link
                href={way.href}
                className="fn-way group"
                data-interactive-surface=""
                data-reveal=""
              >
                <div className="fn-way-text">
                  <span className="fn-way-title">
                    {isBn ? way.titleBn : way.title}
                  </span>
                  <span className="fn-way-meta">
                    {isBn ? way.metaBn : way.meta}
                  </span>
                </div>
                <span aria-hidden="true" className="fn-way-arrow">
                  <ArrowRight className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <DraftStack
        publishedCount={publishedCount}
        latestTitle={
          latestTitle
            ? pickLocalizedText(locale, latestTitle, latestTitleBn)
            : undefined
        }
      />
    </section>
  );
}
