import type { Metadata } from "next";
import { ResumeToolbar } from "@/components/resume/resume-toolbar";
import { SKILL_TIER_META, SKILL_TIER_ORDER } from "@/lib/project-meta";
import { getResumePageData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Resume",
    description: `Curriculum vitae, production roles, shipped builds, and engineering capabilities of ${siteConfig.identity.fullName}.`,
    path: "/resume",
    siteConfig,
    siteUrl,
  });
}

export default async function ResumePage() {
  const { siteConfig, experiences, projects, capabilities, profileLinks } =
    await getResumePageData();

  const githubUrl =
    profileLinks.find((l) => l.iconKey === "github")?.url ??
    "https://github.com/sahabulislamsifat";
  const linkedinUrl =
    profileLinks.find((l) => l.iconKey === "linkedin")?.url ??
    "https://linkedin.com/in/sahabulislamsifat";
  const siteHost = siteConfig.seo.siteUrl.replace(/^https?:\/\//i, "");

  return (
    <main className="mx-auto max-w-[880px] px-4 pt-10 pb-24 sm:px-8 lg:pt-14 print:max-w-none print:p-0">
      <ResumeToolbar email={siteConfig.contact.email} />

      {/* A4 Document Sheet */}
      <article
        aria-label="Curriculum Vitae"
        className="rounded-sm border border-border-subtle bg-surface p-6 text-text-primary shadow-card sm:p-10 lg:p-12 print:border-0 print:bg-white print:p-0 print:shadow-none"
      >
        {/* Document Header (Zero phone/street address PII) */}
        <header className="border-b border-border-strong pb-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-text-primary sm:text-3xl">
                {siteConfig.identity.fullName}
              </h1>
              <p className="mt-1 text-sm font-medium text-accent sm:text-base">
                {siteConfig.resumeMeta.headline}
              </p>
            </div>

            <div className="font-mono text-xs text-text-secondary sm:text-right">
              <div>
                {siteConfig.identity.location} ({siteConfig.identity.timezone})
              </div>
              <div className="mt-0.5">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="underline decoration-border-strong underline-offset-2 hover:text-text-primary"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-text-muted">
            <a
              href={siteConfig.seo.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-primary"
            >
              {siteHost}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-primary"
            >
              github.com/sahabulislamsifat
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-primary"
            >
              linkedin.com/in/sahabulislamsifat
            </a>
          </div>
        </header>

        {/* Summary */}
        <section className="mt-6 border-b border-border-subtle pb-5">
          <h2 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-text-muted uppercase">
            Summary
          </h2>
          <p className="mt-2 max-w-[74ch] text-[14px] leading-relaxed text-text-secondary">
            {siteConfig.resumeMeta.summary}
          </p>
        </section>

        {/* Verified Experience */}
        <section className="mt-6 border-b border-border-subtle pb-5">
          <h2 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-text-muted uppercase">
            Experience
          </h2>

          <div className="mt-3.5 space-y-5">
            {experiences.map((exp) => (
              <div key={exp.id} className="print-avoid-break">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                  <div>
                    <h3 className="text-[15px] font-semibold text-text-primary">
                      {exp.role}
                    </h3>
                    <div className="text-[13px] font-medium text-text-secondary">
                      {exp.organization}
                      {exp.location ? ` · ${exp.location}` : ""}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-medium text-text-muted tabular-nums">
                    {exp.periodLabel}
                  </span>
                </div>

                <p className="mt-1.5 text-[13px] leading-relaxed text-text-secondary">
                  {exp.summary}
                </p>

                <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-text-secondary marker:text-accent">
                  {exp.highlights.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Selected Projects */}
        <section className="mt-6 border-b border-border-subtle pb-5">
          <h2 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-text-muted uppercase">
            Selected Projects
          </h2>

          <div className="mt-3.5 space-y-4">
            {projects.map((project) => {
              const displayUrls = [project.liveUrl, project.repoUrl].filter(
                (val): val is string => Boolean(val)
              );

              return (
                <div key={project.slug} className="print-avoid-break">
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                    <div className="text-[14px] font-semibold text-text-primary">
                      {project.title}{" "}
                      <span className="font-normal text-text-muted">
                        — {project.role}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-text-muted">
                      {project.statusLabel}
                    </span>
                  </div>

                  <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">
                    {project.overview}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-text-muted">
                    <span>Stack: {project.techStack.slice(0, 6).join(", ")}</span>
                    {displayUrls.length > 0 ? (
                      displayUrls.map((url) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-border-strong underline-offset-2 hover:text-text-primary"
                        >
                          {url.replace(/^https?:\/\//i, "")}
                        </a>
                      ))
                    ) : (
                      <span>Private Architecture Case Study</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3-Tier Capabilities (Honest Breakdown — No References/Certifications) */}
        <section className="mt-6">
          <h2 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-text-muted uppercase">
            Capabilities
          </h2>

          <div className="mt-3 space-y-2.5">
            {SKILL_TIER_ORDER.map((tierKey) => {
              const meta = SKILL_TIER_META[tierKey];
              const names = capabilities
                .filter((cap) => cap.tier === tierKey)
                .map((cap) => cap.name);

              return (
                <div
                  key={tierKey}
                  className="print-avoid-break text-[13px] leading-relaxed"
                >
                  <span className="font-semibold text-text-primary">
                    {meta.title}:{" "}
                  </span>
                  <span className="text-text-secondary">
                    {names.join(" · ")}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </article>
    </main>
  );
}
