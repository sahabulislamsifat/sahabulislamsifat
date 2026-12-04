"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/chrome/chrome-icons";
import { isOptimizableImageSrc } from "@/lib/image-src";
import { useLocale } from "@/components/providers/locale-provider";
import { CertificatesPreviewer } from "@/components/resume/certificates-previewer";
import { ResumeDeskShell } from "@/components/resume/resume-desk";
import {
  MonoLabel,
  TagList,
} from "@/components/ui/portfolio-primitives";
import type { ChromeCapabilitySummary } from "@/lib/chrome-data";
import type { HomeExperience } from "@/lib/home-data";
import { pickLocalizedList, pickLocalizedText } from "@/lib/i18n/localize";
import type {
  PublicCertificate,
  PublicProfileLink,
  PublicProject,
  PublicSkillTrack,
} from "@/lib/public-pages-data";
import {
  SKILL_TIER_META,
  SKILL_TIER_ORDER,
  type SkillTierKey,
} from "@/lib/project-meta";
import type { SiteConfigPayload } from "@/lib/validations";

const SKILL_TIER_TITLES_BN: Record<SkillTierKey, string> = {
  CORE_STACK: "মূল ও প্রোডাকশন স্ট্যাক",
  PROJECT_EXPERIENCE: "প্রজেক্ট অভিজ্ঞতা ও অবকাঠামো",
  CURRENTLY_EXPLORING: "বর্তমান গবেষণা ও বিকাশ",
};

interface ResumeClientProps {
  siteConfig: SiteConfigPayload;
  avatarUrl: string | null;
  githubLink: string;
  linkedinLink: string;
  siteHost: string;
  experiences: HomeExperience[];
  projects: PublicProject[];
  capabilities: ChromeCapabilitySummary[];
  skillTracks: PublicSkillTrack[];
  certificates: PublicCertificate[];
  profileLinks?: PublicProfileLink[];
}

export function ResumeClient({
  siteConfig,
  avatarUrl,
  githubLink,
  linkedinLink,
  siteHost,
  experiences,
  projects,
  capabilities,
  skillTracks,
  certificates,
}: ResumeClientProps) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const { biography, bilingualOverrides } = siteConfig;
  const orderedEducation = [...biography.education].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
  const primaryUni = orderedEducation[0];
  const primaryUniLabel = primaryUni
    ? isBn && primaryUni.institutionBn?.trim()
      ? primaryUni.institutionBn.trim()
      : primaryUni.institution
    : isBn
      ? "ঢাকা সেন্ট্রাল ইউনিভার্সিটি"
      : "Dhaka Central University";

  const headline =
    isBn && bilingualOverrides?.identityTitleBn?.trim()
      ? bilingualOverrides.identityTitleBn.trim()
      : isBn
        ? messages.hero.defaultTitle
        : siteConfig.resumeMeta.headline;

  return (
    <>
      <ResumeDeskShell email={siteConfig.contact.email}>
        {/* Header — strict zero PII (no phone / WhatsApp / street address / DOB) */}
        <header className="flex flex-col gap-6 border-b border-line pb-7 lg:flex-row lg:items-start lg:justify-between print:flex-row print:items-start print:justify-between print:border-neutral-300 print:pb-4">
          <div className="flex items-start gap-4">
            {avatarUrl ? (
              isOptimizableImageSrc(avatarUrl) ? (
                <Image
                  src={avatarUrl}
                  alt={siteConfig.identity.fullName}
                  width={64}
                  height={64}
                  sizes="64px"
                  quality={75}
                  priority
                  className="size-16 shrink-0 rounded-xs bg-transparent object-cover object-top print:size-12 print:rounded-xs"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={siteConfig.identity.fullName}
                  width={64}
                  height={64}
                  className="size-16 shrink-0 rounded-xs bg-transparent object-cover object-top print:size-12 print:rounded-xs"
                />
              )
            ) : (
              <div
                aria-hidden="true"
                className="flex size-16 shrink-0 items-center justify-center rounded-xs bg-foreground font-mono text-base font-semibold tracking-wider text-background print:size-12 print:rounded-xs print:bg-neutral-900 print:text-white"
              >
                {siteConfig.identity.monogram}
              </div>
            )}

            <div className="min-w-0">
              <h1 className="m-0 text-[clamp(1.6rem,3.4vw,2.25rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground print:text-[18pt] print:text-black">
                {siteConfig.identity.fullName}
              </h1>
              <p className="mt-1.5 text-[15px] font-medium text-primary-text print:mt-1 print:text-[10pt] print:text-neutral-700">
                {headline}
              </p>
              <p className="mt-1 font-mono text-[11.5px] text-muted-foreground print:text-[8.5pt] print:text-neutral-600">
                {pickLocalizedText(
                  locale,
                  siteConfig.identity.location,
                  bilingualOverrides?.identityLocationBn ||
                    (isBn ? "ঢাকা, বাংলাদেশ" : null)
                )}{" "}
                ({siteConfig.identity.timezone})
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-0.5 font-mono text-[12px] text-ink-soft lg:items-end lg:text-right print:gap-1 print:text-[8.5pt] print:text-neutral-700">
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="inline-flex min-h-9 items-center [overflow-wrap:anywhere] transition-colors hover:text-primary-text lg:min-h-6 print:min-h-0 print:text-black"
            >
              {siteConfig.contact.email}
            </a>
            <a
              href={siteConfig.seo.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center [overflow-wrap:anywhere] transition-colors hover:text-primary-text lg:min-h-6 print:min-h-0 print:text-neutral-800"
            >
              {siteHost}
            </a>
            <div className="mt-0.5 flex flex-wrap items-center gap-2.5 sm:justify-end">
              <a
                href={githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-0.5 transition-colors hover:text-primary-text lg:min-h-6 print:min-h-0 print:text-neutral-800"
              >
                <span>GitHub</span>
                <ArrowUpRight className="size-3 no-print" aria-hidden="true" />
              </a>
              <span aria-hidden="true" className="text-muted-foreground/50">
                ·
              </span>
              <a
                href={linkedinLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-0.5 transition-colors hover:text-primary-text lg:min-h-6 print:min-h-0 print:text-neutral-800"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="size-3 no-print" aria-hidden="true" />
              </a>
              <span aria-hidden="true" className="text-muted-foreground/50">
                ·
              </span>
              <a
                href={siteConfig.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1 transition-colors hover:text-primary-text lg:min-h-6 print:min-h-0 print:text-neutral-800"
              >
                <WhatsAppIcon className="size-3.5" />
                <span>{messages.contact.whatsappLabel}</span>
                <ArrowUpRight className="size-3 no-print" aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>

        {/* Glance Strip */}
        <dl className="grid grid-cols-1 gap-4 border-b border-line py-5 lg:grid-cols-3 print:grid-cols-3 print:border-neutral-300 print:py-3">
          <div>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground print:text-[7.5pt] print:text-neutral-500">
              {messages.resumePage.glanceSince}
            </dt>
            <dd className="mt-1 font-mono text-[13.5px] font-medium text-foreground print:text-[9pt] print:text-black">
              {messages.resumePage.glanceSinceVal}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground print:text-[7.5pt] print:text-neutral-500">
              {messages.resumePage.glanceFocus}
            </dt>
            <dd className="mt-1 text-[13.5px] font-medium text-foreground print:text-[9pt] print:text-black">
              {messages.resumePage.glanceFocusVal}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground print:text-[7.5pt] print:text-neutral-500">
              {messages.resumePage.glanceUniversity}
            </dt>
            <dd className="mt-1 text-[13.5px] font-medium text-foreground print:text-[9pt] print:text-black">
              {primaryUniLabel}
            </dd>
          </div>
        </dl>

        {/* Summary */}
        <section
          aria-labelledby="resume-summary-heading"
          className="border-b border-line py-4 lg:py-6 print:border-neutral-300 print:py-3.5"
        >
          <h2
            id="resume-summary-heading"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground print:text-[8pt] print:text-neutral-500"
          >
            {messages.resumePage.profileHeading}
          </h2>
          <p className="mt-2.5 max-w-[74ch] text-[14.5px] leading-[1.68] text-ink-soft print:mt-1.5 print:text-[9pt] print:leading-[1.45] print:text-neutral-800">
            {pickLocalizedText(
              locale,
              siteConfig.resumeMeta.summary,
              siteConfig.resumeMeta.summaryBn
            )}
          </p>
        </section>

        {/* Experience */}
        <section
          aria-labelledby="resume-experience-heading"
          className="border-b border-line py-7 print:border-neutral-300 print:py-4"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="resume-experience-heading"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground print:text-[8pt] print:text-neutral-500"
            >
              {messages.resumePage.experienceHeading}
            </h2>
            <MonoLabel
              tone="muted"
              data-numeric=""
              className="print:text-[7.5pt] print:text-neutral-500"
            >
              {String(experiences.length).padStart(2, "0")}{" "}
              {messages.resumePage.rolesSuffix}
            </MonoLabel>
          </div>

          <div className="mt-5 space-y-6 print:mt-3 print:space-y-3.5">
            {experiences.map((exp) => {
              const role = pickLocalizedText(locale, exp.role, exp.roleBn);
              const org = pickLocalizedText(
                locale,
                exp.organization,
                exp.organizationBn
              );
              const period = pickLocalizedText(
                locale,
                exp.periodLabel,
                exp.periodLabelBn
              );
              const loc = pickLocalizedText(
                locale,
                exp.location ?? "",
                exp.locationBn
              );
              const summary = pickLocalizedText(
                locale,
                exp.summary,
                exp.summaryBn
              );
              const highlights = pickLocalizedList(
                locale,
                exp.highlights,
                exp.highlightsBn
              );

              return (
                <div
                  key={exp.id}
                  data-slot="resume-entry"
                  className="space-y-2 print:space-y-1"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 print:flex-row">
                    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <h3 className="inline text-[15.5px] font-semibold tracking-[-0.015em] text-foreground print:text-[10pt] print:text-black">
                        {role}
                      </h3>
                      <span className="text-[14px] text-ink-soft print:text-[9.5pt] print:text-neutral-700">
                        {" "}
                        — {org}
                      </span>
                    </div>
                    <div className="max-w-full font-mono text-[11.5px] tabular-nums text-muted-foreground [overflow-wrap:anywhere] lg:text-right print:text-[8.5pt] print:text-neutral-600">
                      {period}
                      {loc ? ` · ${loc}` : ""}
                    </div>
                  </div>

                  <p className="text-[13.5px] leading-[1.6] text-ink-soft print:text-[8.75pt] print:leading-[1.4] print:text-neutral-700">
                    {summary}
                  </p>

                  {highlights.length > 0 ? (
                    <ul className="space-y-1 pt-0.5 print:space-y-0.5">
                      {highlights.map((bullet) => (
                        <li
                          key={bullet}
                          data-slot="resume-bullet"
                          className="text-[13.5px] leading-[1.58] text-ink-soft print:text-[8.6pt] print:leading-[1.38] print:text-neutral-800"
                        >
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {exp.techStack.length > 0 ? (
                    <p className="pt-0.5 font-mono text-[11px] text-muted-foreground print:text-[7.75pt] print:text-neutral-600">
                      {exp.techStack.join(" · ")}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Education — Dhaka Central University Prioritized */}
        <section
          aria-labelledby="resume-education-heading"
          className="border-b border-line py-7 print:border-neutral-300 print:py-4"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="resume-education-heading"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground print:text-[8pt] print:text-neutral-500"
            >
              {messages.resumePage.educationHeading}
            </h2>
            <MonoLabel
              tone="muted"
              data-numeric=""
              className="print:text-[7.5pt] print:text-neutral-500"
            >
              {String(orderedEducation.length).padStart(2, "0")}
            </MonoLabel>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3 print:mt-2.5 print:grid-cols-3 print:gap-3">
            {orderedEducation.map((edu) => (
              <div key={edu.id} data-slot="resume-entry" className="space-y-1">
                <p className="m-0 font-mono text-[11px] text-primary-text print:text-[8pt] print:text-neutral-600">
                  {pickLocalizedText(locale, edu.period, edu.periodBn)}
                </p>
                <h3 className="m-0 text-[14.5px] font-semibold text-foreground print:text-[9.25pt] print:text-black">
                  {pickLocalizedText(locale, edu.degree, edu.degreeBn)}
                </h3>
                <p className="m-0 text-[13px] text-ink-soft print:text-[8.5pt] print:text-neutral-700">
                  {edu.institutionUrl ? (
                    <a
                      href={edu.institutionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-0.5 text-foreground no-underline hover:text-primary-text lg:min-h-11 print:min-h-0 print:text-black"
                    >
                      <span>
                        {pickLocalizedText(
                          locale,
                          edu.institution,
                          edu.institutionBn
                        )}
                      </span>
                      <ArrowUpRight className="size-3 no-print" aria-hidden="true" />
                    </a>
                  ) : (
                    pickLocalizedText(
                      locale,
                      edu.institution,
                      edu.institutionBn
                    )
                  )}
                </p>
                <p className="m-0 font-mono text-[11px] text-muted-foreground print:text-[7.75pt] print:text-neutral-600">
                  {pickLocalizedText(locale, edu.result, edu.resultBn)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Teaching, Community (BADHON) & Languages — Strict Zero PII */}
        <section
          aria-labelledby="resume-community-heading"
          className="border-b border-line py-7 print:border-neutral-300 print:py-4"
        >
          <h2
            id="resume-community-heading"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground print:text-[8pt] print:text-neutral-500"
          >
            {messages.resumePage.teachingCommunityHeading}
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-3 print:mt-2.5 print:grid-cols-3 print:gap-3">
            <div data-slot="resume-entry" className="space-y-1">
              <p className="m-0 font-mono text-[11px] text-primary-text print:text-[8pt] print:text-neutral-600">
                {pickLocalizedText(
                  locale,
                  biography.teaching.period,
                  biography.teaching.periodBn
                )}
              </p>
              <h3 className="m-0 text-[14.5px] font-semibold text-foreground print:text-[9.25pt] print:text-black">
                {pickLocalizedText(
                  locale,
                  biography.teaching.role,
                  biography.teaching.roleBn
                )}
              </h3>
              <p className="m-0 text-[12.5px] leading-[1.55] text-ink-soft print:text-[8.25pt] print:text-neutral-700">
                {pickLocalizedText(
                  locale,
                  biography.teaching.summary,
                  biography.teaching.summaryBn
                )}
              </p>
            </div>

            {biography.community.map((item) => (
              <div key={item.id} data-slot="resume-entry" className="space-y-1">
                <p className="m-0 font-mono text-[11px] text-primary-text print:text-[8pt] print:text-neutral-600">
                  {pickLocalizedText(locale, item.context, item.contextBn)} ·{" "}
                  {pickLocalizedText(locale, item.period, item.periodBn)}
                </p>
                <h3 className="m-0 text-[14.5px] font-semibold text-foreground print:text-[9.25pt] print:text-black">
                  {pickLocalizedText(
                    locale,
                    item.organization,
                    item.organizationBn
                  )}
                </h3>
                <p className="m-0 text-[12.5px] leading-[1.55] text-ink-soft print:text-[8.25pt] print:text-neutral-700">
                  {pickLocalizedText(locale, item.role, item.roleBn)} —{" "}
                  {pickLocalizedText(locale, item.summary, item.summaryBn)}
                </p>
              </div>
            ))}

            <div data-slot="resume-entry" className="space-y-1.5">
              <p className="m-0 font-mono text-[11px] text-primary-text print:text-[8pt] print:text-neutral-600">
                {pickLocalizedText(
                  locale,
                  biography.roots.hometown,
                  biography.roots.hometownBn
                )}{" "}
                →{" "}
                {pickLocalizedText(
                  locale,
                  biography.roots.currentBase,
                  biography.roots.currentBaseBn
                )}
              </p>
              <h3 className="m-0 text-[14.5px] font-semibold text-foreground print:text-[9.25pt] print:text-black">
                {messages.storyPage.languagesLabel}
              </h3>
              <p className="m-0 text-[12.5px] text-ink-soft print:text-[8.25pt] print:text-neutral-700">
                {biography.roots.languages
                  .map(
                    (l) =>
                      `${pickLocalizedText(locale, l.name, l.nameBn)} (${pickLocalizedText(locale, l.level, l.levelBn)})`
                  )
                  .join(" · ")}
              </p>
              <p className="m-0 font-mono text-[11px] text-muted-foreground print:text-[7.75pt] print:text-neutral-600">
                {pickLocalizedList(
                  locale,
                  biography.roots.softSkills,
                  biography.roots.softSkillsBn
                )
                  .slice(0, 3)
                  .join(" · ")}
              </p>
            </div>
          </div>
        </section>

        {/* Selected Projects */}
        <section
          aria-labelledby="resume-projects-heading"
          className="border-b border-line py-7 print:border-neutral-300 print:py-4"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="resume-projects-heading"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground print:text-[8pt] print:text-neutral-500"
            >
              {messages.resumePage.selectedWorkHeading}
            </h2>
            <MonoLabel
              tone="muted"
              data-numeric=""
              className="print:text-[7.5pt] print:text-neutral-500"
            >
              {String(projects.length).padStart(2, "0")}{" "}
              {messages.resumePage.projectsSuffix}
            </MonoLabel>
          </div>

          <div className="mt-5 space-y-5 print:mt-3 print:space-y-3">
            {projects.map((project) => (
              <div
                key={project.slug}
                data-slot="resume-entry"
                className="space-y-1.5 print:space-y-0.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div className="min-w-0">
                    <h3 className="inline text-[15px] font-semibold tracking-[-0.015em] text-foreground print:text-[9.75pt] print:text-black">
                      {pickLocalizedText(locale, project.title, project.titleBn)}
                    </h3>
                    <span className="text-[13px] text-muted-foreground print:text-[8.5pt] print:text-neutral-600">
                      {" "}
                      · {pickLocalizedText(locale, project.role, project.roleBn)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-muted-foreground print:text-[8pt] print:text-neutral-700">
                    <Link
                      href={`/work/${project.slug}`}
                      className="inline-flex items-center gap-0.5 text-ink-soft transition-colors hover:text-primary-text print:text-neutral-800"
                    >
                      <span>{messages.workShowcase.viewCaseStudy}</span>
                      <ArrowUpRight className="size-3 no-print" aria-hidden="true" />
                    </Link>

                    {project.liveUrl ? (
                      <>
                        <span aria-hidden="true" className="text-muted-foreground/40">
                          ·
                        </span>
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-ink-soft transition-colors hover:text-primary-text print:text-neutral-800"
                        >
                          <span>{messages.workShowcase.visitLive}</span>
                          <ArrowUpRight className="size-3 no-print" aria-hidden="true" />
                        </a>
                      </>
                    ) : null}

                    {project.repoUrl ? (
                      <>
                        <span aria-hidden="true" className="text-muted-foreground/40">
                          ·
                        </span>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-ink-soft transition-colors hover:text-primary-text print:text-neutral-800"
                        >
                          <span>{messages.workShowcase.viewSource}</span>
                          <ArrowUpRight className="size-3 no-print" aria-hidden="true" />
                        </a>
                      </>
                    ) : null}
                  </div>
                </div>

                <p className="text-[13.5px] leading-[1.58] text-ink-soft print:text-[8.6pt] print:leading-[1.38] print:text-neutral-700">
                  {pickLocalizedText(
                    locale,
                    project.tagline,
                    project.taglineBn
                  )}
                </p>

                {project.techStack.length > 0 ? (
                  <p className="font-mono text-[11px] text-muted-foreground print:text-[7.75pt] print:text-neutral-600">
                    {project.techStack.slice(0, 7).join(" · ")}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        {/* Extensible Skill Tracks & Tiered Stack (Zero References / Zero Credentials) */}
        <section
          aria-labelledby="resume-capabilities-heading"
          className="pt-7 print:pt-4"
        >
          <h2
            id="resume-capabilities-heading"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground print:text-[8pt] print:text-neutral-500"
          >
            {messages.resumePage.capabilitiesHeading}
          </h2>

          {skillTracks.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-4 border-b border-line pb-5 lg:grid-cols-2 print:mt-2.5 print:grid-cols-2 print:border-neutral-300 print:pb-3">
              {skillTracks.map((track) => (
                <div key={track.id} className="space-y-1">
                  <h3 className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground print:text-[8.25pt] print:text-black">
                    {pickLocalizedText(locale, track.name, track.nameBn)}
                  </h3>
                  <p className="m-0 font-mono text-[11.5px] leading-[1.55] text-ink-soft print:text-[8pt] print:text-neutral-700">
                    {track.capabilities.length > 0
                      ? track.capabilities
                          .map((c) => pickLocalizedText(locale, c.name, c.nameBn))
                          .join(" · ")
                      : pickLocalizedText(
                          locale,
                          track.description,
                          track.descriptionBn
                        )}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3 print:mt-3 print:grid-cols-3 print:gap-4">
            {SKILL_TIER_ORDER.map((tierKey) => {
              const meta = SKILL_TIER_META[tierKey];
              const items = capabilities.filter((cap) => cap.tier === tierKey);
              const localizedItems = items.map((cap) =>
                pickLocalizedText(locale, cap.name, cap.nameBn)
              );

              return (
                <div
                  key={tierKey}
                  data-slot="resume-entry"
                  className="space-y-2.5 print:space-y-1"
                >
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.11em] text-foreground print:text-[8.25pt] print:text-black">
                    {isBn ? SKILL_TIER_TITLES_BN[tierKey] : meta.title}
                  </h3>
                  <TagList items={localizedItems} className="gap-1.5 max-md:flex-nowrap max-md:overflow-x-auto max-md:no-scrollbar max-md:[&>*]:shrink-0 print:hidden" />
                  <p className="hidden font-mono text-[8pt] leading-[1.45] text-neutral-700 print:block">
                    {localizedItems.join(" · ")}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Understated Certificates & Achievements Previewer (Renders null when empty) */}
        <CertificatesPreviewer
          certificates={certificates}
          className="mt-8 print:mt-4"
        />
      </ResumeDeskShell>

      <p className="no-print mt-4 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
        {messages.resumePage.footerHint}
      </p>
    </>
  );
}
