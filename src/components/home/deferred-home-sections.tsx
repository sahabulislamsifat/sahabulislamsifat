"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import type { HomeData } from "@/lib/home-data";
import { pickLocalizedText } from "@/lib/i18n/localize";

const WorkShowcase = dynamic(() =>
  import("@/components/home/work-showcase").then((module) => module.WorkShowcase)
);
const DeliveryCapabilities = dynamic(() =>
  import("@/components/home/delivery-capabilities").then(
    (module) => module.DeliveryCapabilities
  )
);
const ArchitecturePillarsDemo = dynamic(() =>
  import("@/components/home/architecture-pillars-demo").then(
    (module) => module.ArchitecturePillarsDemo
  )
);
const QuoteBand = dynamic(() =>
  import("@/components/home/quote-band").then((module) => module.QuoteBand)
);
const PathTimeline = dynamic(() =>
  import("@/components/home/path-timeline").then((module) => module.PathTimeline)
);
const ContactSplitCard = dynamic(() =>
  import("@/components/home/contact-split-card").then(
    (module) => module.ContactSplitCard
  )
);

type DeferredHomeSectionsProps = {
  projects: HomeData["projects"];
  totalPublishedProjects: HomeData["totalPublishedProjects"];
  experiences: HomeData["experiences"];
  profileLinks: HomeData["profileLinks"];
  stackLayers: HomeData["siteConfig"]["stackLayers"];
  quoteBand: HomeData["siteConfig"]["quoteBand"];
  quoteTextBn?: string | null;
  contact: HomeData["siteConfig"]["contact"];
};

interface PreviewProps {
  index: string;
  title: string;
  description: string;
  items: string[];
  minHeight: number;
  href?: string;
  actionLabel?: string;
}

function SectionPreview({
  index,
  title,
  description,
  items,
  minHeight,
  href,
  actionLabel,
}: PreviewProps) {
  const headingId = React.useId();

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto w-full min-w-0 py-[var(--section-space)]"
      style={{ minHeight }}
    >
      <div className="grid min-w-0 gap-4">
        <p className="mono-label m-0 text-primary-text">{index}</p>
        <h2 id={headingId} className="m-0 text-headline text-balance">
          {title}
        </h2>
        <p className="m-0 max-w-[56ch] text-[15px] leading-[1.7] text-ink-soft">
          {description}
        </p>
        {items.length > 0 ? (
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {items.map((item) => (
              <li
                key={item}
                className="min-w-0 rounded-sm border border-line bg-surface-translucent px-3 py-2.5 text-[13px] leading-[1.6] text-foreground"
              >
                {item}
              </li>
            ))}
          </ul>
        ) : null}
        {href && actionLabel ? (
          <a
            href={href}
            className="inline-flex min-h-11 w-fit items-center rounded-sm border border-line px-3.5 py-2 text-[13px] font-medium text-foreground no-underline hover:border-primary-line hover:text-primary-text"
          >
            {actionLabel}
          </a>
        ) : null}
      </div>
    </section>
  );
}

function NearViewportSection({
  id,
  children,
  preview,
}: {
  id?: string;
  children: React.ReactNode;
  preview: React.ReactNode;
}) {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = React.useState(false);
  const [reservedHeight, setReservedHeight] = React.useState(0);

  React.useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;
    const activate = () => {
      setReservedHeight((height) =>
        Math.max(height, Math.ceil(element.getBoundingClientRect().height))
      );
      setNearViewport(true);
    };
    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(activate, 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        activate();
      },
      { rootMargin: "160px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      id={id}
      ref={sectionRef}
      className="min-w-0"
      style={reservedHeight > 0 ? { minHeight: reservedHeight } : undefined}
    >
      {nearViewport ? (
        <React.Suspense fallback={preview}>{children}</React.Suspense>
      ) : (
        preview
      )}
    </div>
  );
}

export function DeferredHomeSections({
  projects,
  totalPublishedProjects,
  experiences,
  profileLinks,
  stackLayers,
  quoteBand,
  quoteTextBn,
  contact,
}: DeferredHomeSectionsProps) {
  const { locale } = useHydratedLocale();
  const isBn = locale === "bn";
  const projectItems = projects
    .slice(0, 4)
    .map((project) => pickLocalizedText(locale, project.title, project.titleBn));
  const layerItems = stackLayers.map((layer) =>
    pickLocalizedText(locale, layer.title, layer.titleBn)
  );
  const experienceItems = experiences.slice(0, 4).map((experience) =>
    `${pickLocalizedText(locale, experience.role, experience.roleBn)} · ${pickLocalizedText(locale, experience.organization, experience.organizationBn)}`
  );
  const profileItems = profileLinks
    .slice(0, 4)
    .map((link) => pickLocalizedText(locale, link.label, link.labelBn));
  const quote = pickLocalizedText(
    locale,
    quoteBand.quote,
    quoteBand.quoteBn || quoteTextBn
  ).trim();

  return (
    <>
      <NearViewportSection
        id="work"
        preview={
          <SectionPreview
            index="02 // WORK"
            title={isBn ? "নির্বাচিত কাজ" : "Selected work"}
            description={
              isBn
                ? `${new Intl.NumberFormat("bn-BD").format(totalPublishedProjects)}টি প্রকাশিত প্রকল্প।`
                : `${new Intl.NumberFormat("en-US").format(totalPublishedProjects)} published projects.`
            }
            items={projectItems}
            minHeight={700}
            href="/work"
            actionLabel={isBn ? "সব প্রকল্প দেখুন" : "Explore all work"}
          />
        }
      >
        <WorkShowcase
          projects={projects}
          totalPublishedProjects={totalPublishedProjects}
        />
      </NearViewportSection>

      <NearViewportSection
        id="capabilities"
        preview={
          <SectionPreview
            index="03 // DELIVERY"
            title={isBn ? "ডেলিভারি সক্ষমতা" : "Delivery capabilities"}
            description={
              isBn
                ? "পরিকল্পনা থেকে রিলিজ পর্যন্ত পণ্যের কাজের ধাপ।"
                : "The stages that move a product from planning to release."
            }
            items={layerItems}
            minHeight={620}
          />
        }
      >
        <DeliveryCapabilities stackLayers={stackLayers} />
      </NearViewportSection>

      <NearViewportSection
        id="how-i-work"
        preview={
          <SectionPreview
            index="04 // ARCHITECTURE"
            title={isBn ? "আর্কিটেকচার" : "Architecture"}
            description={
              isBn
                ? "নিরাপদ ও রক্ষণাবেক্ষণযোগ্য সফটওয়্যারের ভিত্তি।"
                : "The foundations behind secure, maintainable software."
            }
            items={layerItems}
            minHeight={700}
          />
        }
      >
        <ArchitecturePillarsDemo stackLayers={stackLayers} />
      </NearViewportSection>

      {quoteBand.enabled && quote ? (
        <NearViewportSection
          preview={
            <SectionPreview
              index="05 // TESTIMONIAL"
              title={isBn ? "সহযোগীদের কথা" : "Words from collaborators"}
              description={`“${quote}”`}
              items={[
                quoteBand.author,
                pickLocalizedText(locale, quoteBand.role, quoteBand.roleBn),
              ].filter(Boolean)}
              minHeight={320}
            />
          }
        >
          <QuoteBand
            quoteBand={quoteBand}
            quoteTextBn={quoteTextBn}
          />
        </NearViewportSection>
      ) : null}

      <NearViewportSection
        id="experience"
        preview={
          <SectionPreview
            index="06 // EXPERIENCE"
            title={isBn ? "অভিজ্ঞতার পথ" : "Experience"}
            description={
              isBn
                ? "দায়িত্ব, পণ্য এবং প্রযুক্তির মধ্য দিয়ে শেখা।"
                : "Learning through teams, products, and engineering work."
            }
            items={experienceItems}
            minHeight={660}
          />
        }
      >
        <PathTimeline experiences={experiences} stackLayers={stackLayers} />
      </NearViewportSection>

      <NearViewportSection
        id="contact"
        preview={
          <SectionPreview
            index="07 // CONTACT"
            title={isBn ? "যোগাযোগ" : "Contact"}
            description={contact.email}
            items={profileItems}
            minHeight={460}
            href={`mailto:${contact.email}`}
            actionLabel={isBn ? "ইমেইল পাঠান" : "Send an email"}
          />
        }
      >
        <ContactSplitCard contact={contact} profileLinks={profileLinks} />
      </NearViewportSection>
    </>
  );
}
