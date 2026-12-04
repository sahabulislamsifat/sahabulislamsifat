"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/chrome/chrome-icons";
import {
  usePrefersReducedMotion,
  useSpotlight,
} from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import {
  ArchitecturalCorners,
  MonoLabel,
  Section,
  StatusDot,
  useCopyToClipboard,
} from "@/components/ui/portfolio-primitives";
import type { ChromeProfileLinkSummary } from "@/lib/chrome-data";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { SiteConfigPayload } from "@/lib/validations";

const SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 26,
  mass: 0.7,
} as const;

function CopyEmail({ email }: { email: string }) {
  const { messages } = useLocale();
  const { status, copy } = useCopyToClipboard(2400);
  const reduceMotion = usePrefersReducedMotion();
  const [burst, setBurst] = useState(0);
  const copied = status === "copied";
  const failed = status === "failed";

  return (
    <>
      <motion.button
        type="button"
        onClick={async () => {
          const ok = await copy(email);
          if (ok && !reduceMotion) {
            setBurst((value) => value + 1);
          }
        }}
        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
        transition={SPRING}
        aria-label={`${messages.contact.copyEmail}: ${email}`}
        className="contact-copy group/copy relative isolate inline-flex h-10 max-w-full cursor-pointer items-center gap-2.5 rounded-sm bg-primary pr-1.5 pl-4 text-left text-primary-foreground shadow-accent outline-offset-4 sm:h-11 sm:gap-3 sm:pr-2 sm:pl-5"
      >
        <AnimatePresence>
          {burst > 0 && !reduceMotion ? (
            <motion.span
              key={burst}
              aria-hidden="true"
              initial={{ opacity: 0.55, scale: 1 }}
              animate={{ opacity: 0, scale: 1.25 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 -z-10 rounded-sm border-2 border-primary-line"
            />
          ) : null}
        </AnimatePresence>

        <span className="min-w-0 whitespace-nowrap font-mono text-[13px] font-semibold tracking-[-0.01em] sm:text-[14px]">
          {email}
        </span>

        <span
          aria-hidden="true"
          className="relative grid size-7 shrink-0 place-items-center rounded-xs bg-[color-mix(in_srgb,currentColor_18%,transparent)] sm:size-8"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {copied ? (
              <motion.svg
                key="check"
                viewBox="0 0 16 16"
                className="size-[18px] fill-none stroke-current stroke-[2] [stroke-linecap:round] [stroke-linejoin:round]"
                initial={
                  reduceMotion ? false : { scale: 0.4, opacity: 0, rotate: -20 }
                }
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={reduceMotion ? undefined : { scale: 0.4, opacity: 0 }}
                transition={SPRING}
              >
                <motion.path
                  d="m3.5 8.4 3 2.85 6-6.5"
                  initial={{ pathLength: reduceMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.05 }}
                />
              </motion.svg>
            ) : (
              <motion.svg
                key="copy"
                viewBox="0 0 16 16"
                className="size-[18px] fill-none stroke-current stroke-[1.5] [stroke-linejoin:round]"
                initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reduceMotion ? undefined : { scale: 0.4, opacity: 0 }}
                transition={SPRING}
              >
                <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
                <path d="M10.75 5.25v-1.5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1.5" />
              </motion.svg>
            )}
          </AnimatePresence>
        </span>
      </motion.button>

      <p
        className="mono-label m-0 min-h-5 text-muted-foreground"
        aria-live="polite"
      >
        {copied ? (
          <span className="text-success">{messages.contact.copied}</span>
        ) : failed ? (
          <span className="text-destructive">{messages.contact.copyFailed}</span>
        ) : (
          <span>{messages.contact.pressToCopy}</span>
        )}
      </p>
    </>
  );
}

export function ContactSplitCard({
  contact,
  profileLinks,
}: {
  contact: SiteConfigPayload["contact"];
  profileLinks: ChromeProfileLinkSummary[];
}) {
  const { locale, messages } = useLocale();
  const spotlight = useSpotlight({ size: 640 });
  const reachLinks = profileLinks
    .filter(
      (link) =>
        !link.url.startsWith("mailto:") &&
        link.iconKey.toLowerCase() !== "mail" &&
        link.iconKey.toLowerCase() !== "whatsapp"
    )
    .slice(0, 6);

  const rowClass =
    "group/row flex min-h-14 w-full min-w-0 items-center justify-between gap-4 border-b border-line py-3 text-[15.5px] font-medium text-foreground no-underline transition-colors duration-200 pointer-fine:hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <Section
      aria-labelledby="contact-title"
      data-slot="contact-band"
      className="relative"
    >
      <div
        {...spotlight}
        data-interactive-surface=""
        data-reveal=""
        className="group/contact relative isolate min-w-0 overflow-hidden rounded-sm border border-line bg-surface-solid px-[clamp(24px,6vw,88px)] pt-[clamp(40px,6vw,88px)] pb-[clamp(32px,5vw,72px)] shadow-surface transition-[border-color,box-shadow] duration-200"
      >
        <ArchitecturalCorners />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70%] bg-[radial-gradient(60%_80%_at_85%_0%,color-mix(in_srgb,var(--theme-accent)_12%,transparent),transparent_70%)] opacity-55 transition-opacity duration-300 motion-reduce:transition-none group-hover/contact:opacity-90 group-focus-within/contact:opacity-90"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[clamp(24px,6vw,88px)] top-0 z-10 h-px origin-center scale-x-75 opacity-60 transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover/contact:scale-x-100 group-hover/contact:opacity-100 group-focus-within/contact:scale-x-100 group-focus-within/contact:opacity-100"
          style={{
            background:
              "linear-gradient(90deg, transparent, color-mix(in srgb, var(--theme-accent) 42%, transparent) 18%, var(--theme-highlight) 50%, color-mix(in srgb, var(--theme-accent) 42%, transparent) 82%, transparent)",
          }}
        />

        <div className="grid min-w-0 gap-x-[clamp(40px,5.5vw,84px)] gap-y-10 lg:grid-cols-[minmax(0,6.2fr)_minmax(0,4.8fr)]">
          <div className="min-w-0">
            <p className="mono-label m-0 flex items-center gap-2.5 text-muted-foreground">
              <span className="text-primary-text">05</span>
              <span aria-hidden="true" className="h-px w-5 bg-line-strong" />
              <span>{messages.contact.eyebrow}</span>
            </p>
            <h2
              id="contact-title"
              className="mt-5 mb-0 max-w-[16ch] text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98] font-[620] tracking-[-0.045em] text-balance text-foreground [overflow-wrap:anywhere]"
            >
              {messages.contact.title}
            </h2>
            <p className="mt-5 mb-0 max-w-[48ch] text-lead text-ink-soft">
              {pickLocalizedText(
                locale,
                contact.availabilityNote,
                contact.availabilityNoteBn
              )}
            </p>
            {contact.email ? (
              <div className="mt-8 grid min-w-0 justify-items-start gap-2.5 md:mt-10">
                <CopyEmail email={contact.email} />
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-xs border border-line bg-surface-raised px-3.5 py-2 text-sm font-medium text-foreground no-underline transition-colors hover:border-primary-line hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <WhatsAppIcon className="size-4 shrink-0" />
                  <span>{messages.contact.whatsappLabel}</span>
                  <span className="truncate font-mono text-[11px] text-muted-foreground">
                    {contact.whatsappNumber}
                  </span>
                </a>
              </div>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col justify-start gap-10 border-t border-line pt-8 lg:mt-[calc(var(--text-mono-label,12px)+2.25rem)] lg:border-t-0 lg:border-l lg:pt-0 lg:pl-[clamp(28px,3.5vw,48px)]">
            <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-1">
              <div className="min-w-0">
                <dt className="mono-label text-muted-foreground">
                  {locale === "bn" ? "কাজের অবস্থান" : "Availability"}
                </dt>
                <dd className="m-0 mt-2 flex items-start gap-2.5 text-[15.5px] leading-snug text-ink-soft">
                  <span
                    aria-hidden="true"
                    className="relative mt-[0.45em] flex size-2 shrink-0"
                  >
                    <span className="absolute inset-0 rounded-full bg-primary opacity-45 motion-safe:animate-ping motion-reduce:animate-none" />
                    <StatusDot className="relative z-10" />
                  </span>
                  <span>
                    {locale === "bn" ? "ঢাকা, বাংলাদেশ" : "Dhaka, Bangladesh"}
                    <br />
                    <span className="text-muted-foreground">
                      {locale === "bn"
                        ? "রিমোট কলাবোরেশন ও প্রোডাক্ট নির্মাণ"
                        : "Remote collaborations & product builds"}
                    </span>
                  </span>
                </dd>
              </div>
            </dl>

            <div className="min-w-0">
              <MonoLabel className="block">{messages.contact.linksLabel}</MonoLabel>
              <ul className="m-0 mt-2 grid list-none border-t border-line p-0">
                {contact.email ? (
                  <li className="min-w-0">
                    <a href={`mailto:${contact.email}`} className={rowClass}>
                      <span>{messages.contact.sendEmail}</span>
                      <span
                        aria-hidden="true"
                        className="text-muted-foreground"
                      >
                        @
                      </span>
                    </a>
                  </li>
                ) : null}
                {reachLinks.map((link) => (
                  <li key={`${link.url}-${link.label}`} className="min-w-0">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={rowClass}
                    >
                      <span className="min-w-0 whitespace-nowrap">
                        {pickLocalizedText(locale, link.label, link.labelBn)}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                        {link.handle ? (
                          <span className="hidden font-mono text-[11px] sm:inline">
                            {link.handle}
                          </span>
                        ) : null}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-4 transition-transform duration-200 ease-trace group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
