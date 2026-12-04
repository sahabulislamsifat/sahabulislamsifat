'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { TechBrandIcon } from '@/components/chrome/chrome-icons';
import { useLocale } from '@/components/providers/locale-provider';
import {
  ArchitecturalCorners,
  MonoLabel,
  Section,
  SectionHeading,
} from '@/components/ui/portfolio-primitives';
import { usePrefersReducedMotion } from '@/components/motion/home-motion';
import type { SiteConfigPayload } from '@/lib/validations';
import { cn } from '@/lib/utils';

interface PipelineStageSpec {
  id: string;
  index: string;
  title: string;
  summary: string;
  stack: string[];
  deliverables: string[];
  usedIn: string[];
}

const DEFAULT_STAGES: readonly PipelineStageSpec[] = [
  {
    id: 'interface',
    index: '01',
    title: 'Interface & Design Systems',
    summary:
      'Accessible, zero-CLS App Router interfaces engineered with strict TypeScript contracts, intentional tokens, and responsive craft.',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'shadcn/ui'],
    deliverables: [
      'Deterministic SSR/ISR page boundaries with zero flash of unstyled content',
      'Semantic Glass & Surface CSS tokens supporting light/dark & multi-accent modes',
      'Keyboard-accessible navigation, dialog focus traps, and clean typography scale',
    ],
    usedIn: ['Fly With Safety', 'DeSitudio Agency', 'sahabulislamsifat.me'],
  },
  {
    id: 'motion-3d',
    index: '02',
    title: '3D Web, Motion & Shaders',
    summary:
      '60fps interactive Three.js product stages paired with reduced-motion-aware Framer Motion springs and GSAP ScrollTrigger timelines.',
    stack: ['Three.js', 'React Three Fiber', 'GSAP', 'Framer Motion', 'GLTF / Draco / WebP'],
    deliverables: [
      'Draco mesh compression & WebP texture pipelines for compact 3D asset delivery',
      'GPU-composited transform/opacity springs with reduced-motion safe fallbacks',
      'Synchronized scroll-driven camera chapters with 360° interactive orbit recovery',
    ],
    usedIn: ['Anticyber', 'DeSitudio Agency', 'Personal 3D Experiments'],
  },
  {
    id: 'api-payments',
    index: '03',
    title: 'API & Payment Engineering',
    summary:
      'Schema-validated Express and Next.js Route Handlers enforcing idempotent transactions and server-verified payment state changes.',
    stack: ['Node.js', 'Express.js', 'REST APIs', 'Zod', 'SSLCommerz / Stripe'],
    deliverables: [
      'Strict Zod payload boundaries rejecting malformed requests at the HTTP edge',
      'Server-verified SSLCommerz & Stripe webhook callbacks prior to booking state mutation',
      'Structured JSON error envelopes paired with traceable activity audit logging',
    ],
    usedIn: ['Fly With Safety', 'Study Management System', 'DeSitudio Agency'],
  },
  {
    id: 'identity-access',
    index: '04',
    title: 'Identity & Access Security',
    summary:
      'Multi-tier role governance combining OAuth 2.0 session verification, AES-256-GCM encrypted TOTP MFA, and strict tenant boundaries.',
    stack: ['OAuth 2.0 / Auth.js', 'TOTP MFA', 'Multi-Tier RBAC', 'AES-256-GCM', 'JWT'],
    deliverables: [
      'Four-tier RBAC separating customer, staff, merchant, and super-admin permissions',
      'Owner-allowlisted Google OAuth + HMAC-signed TOTP session step-up protection',
      'Tenant host isolation preventing cross-account reads in multi-tenant storefronts',
    ],
    usedIn: ['Fly With Safety', 'Real-Estate Bidding SaaS', 'Portfolio Control Plane'],
  },
  {
    id: 'data-storage',
    index: '05',
    title: 'Data & Storage Architecture',
    summary:
      'Relational PostgreSQL schemas, atomic draft/live snapshot swaps, document stores, and presigned Cloudflare R2 object pipelines.',
    stack: ['Prisma', 'PostgreSQL', 'MongoDB', 'Cloudflare R2', 'Atomic Transactions'],
    deliverables: [
      'Transitional Draft vs. Live JSONB payloads isolating unpublished CMS edits safely',
      'Indexed Prisma relational modeling across projects, experiences, and analytics events',
      'Direct Cloudflare R2 presigned PUT + fallback server upload proxy with MIME guards',
    ],
    usedIn: ['Fly With Safety', 'Portfolio Control Plane', 'SoloBids'],
  },
  {
    id: 'edge-cms',
    index: '06',
    title: 'Edge Delivery & CMS Control',
    summary:
      'Production Vercel edge routing with on-demand tag revalidation, Git/GitHub CI clarity, and AI agent development workflows.',
    stack: ['Vercel', 'On-Demand ISR', 'Git / GitHub', 'AI Agent Workflows'],
    deliverables: [
      'Tag-based on-demand cache invalidation propagating Control Plane edits instantaneously',
      'Multi-route static prerendering with canonical SEO, OpenGraph, and JSON-LD schema',
      'Disciplined Git branching, deterministic TypeScript checks, and headless QA tooling',
    ],
    usedIn: ['sahabulislamsifat.me', 'Anticyber', 'Fly With Safety'],
  },
];

function StageIcon({ id }: { id: string }) {
  switch (id) {
    case 'interface':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
          <rect
            x="2.5"
            y="3.5"
            width="15"
            height="13"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M2.5 7.5h15M7.5 7.5v9" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'motion-3d':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
          <path
            d="M10 2.5 17 6.5v7l-7 4-7-4v-7l7-4Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="m3 6.5 7 4 7-4M10 10.5v7" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'api-payments':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
          <path
            d="M3.5 6.5h13m-3.5-3 3.5 3-3.5 3M16.5 13.5h-13m3.5-3-3.5 3 3.5 3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'identity-access':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
          <path
            d="M10 2.5 16 5v4.6c0 4-2.5 6.9-6 8-3.5-1.1-6-4-6-8V5l6-2.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 10.2 9.8 11.5l2.7-3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'data-storage':
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
          <ellipse cx="10" cy="5" rx="6.5" ry="2.2" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M3.5 5v5c0 1.2 2.9 2.2 6.5 2.2s6.5-1 6.5-2.2V5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M3.5 10v5c0 1.2 2.9 2.2 6.5 2.2s6.5-1 6.5-2.2v-5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
          <path
            d="M10 2.5 16.5 9 13 9v5.5H7V9H3.5L10 2.5ZM4.5 17.5h11"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function DeliveryCapabilities({
  stackLayers,
}: {
  stackLayers?: SiteConfigPayload['stackLayers'];
}) {
  const { messages } = useLocale();
  const stages = DEFAULT_STAGES.map((stage, index) => {
    const cmsLayer = stackLayers?.[index];
    const msgStage = messages.delivery.stages[stage.id as keyof typeof messages.delivery.stages];
    return {
      ...stage,
      title: msgStage?.title ?? stage.title,
      summary: msgStage?.summary ?? stage.summary,
      deliverables: msgStage?.deliverables ?? stage.deliverables,
      stack: cmsLayer?.stack?.length ? [...cmsLayer.stack] : stage.stack,
    };
  });

  const [selectedId, setSelectedId] = React.useState(stages[0]?.id ?? 'interface');
  const activeStage = stages.find((s) => s.id === selectedId) ?? stages[0]!;
  const reduceMotion = usePrefersReducedMotion();

  return (
    <Section aria-labelledby="delivery-capabilities-heading" spacing="compact" data-reveal="">
      <SectionHeading
        id="delivery-capabilities-heading"
        index="03"
        eyebrow={messages.delivery.eyebrow}
        title={messages.delivery.title}
        description={messages.delivery.description}
      />

      <div
        className="relative overflow-hidden rounded-xs border border-line bg-surface-solid p-4 shadow-raised sm:p-6"
        data-interactive-surface=""
        data-spotlight=""
        data-reveal=""
      >
        <ArchitecturalCorners />

        {/* 6 Interactive Stage Tabs */}
        <div
          role="tablist"
          aria-label="Engineering delivery pipeline stages"
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
        >
          {stages.map((stage) => {
            const active = stage.id === activeStage.id;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(stage.id)}
                data-interactive-surface=""
                className={cn(
                  'relative flex h-auto min-h-11 cursor-pointer items-center gap-3 rounded-xs border px-3.5 py-2.5 text-left transition-colors',
                  active
                    ? 'border-primary-line/60 bg-accent-soft text-foreground shadow-sm'
                    : 'border-line bg-surface-raised/60 text-ink-soft hover:border-line-strong hover:text-foreground',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="delivery-stage-indicator"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-xs border border-primary-line/50 bg-accent-soft"
                  />
                ) : null}
                <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-xs border border-line bg-surface-solid text-primary-text">
                  <StageIcon id={stage.id} />
                </span>
                <span className="relative z-10 min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    {messages.delivery.stageLabel} {stage.index}
                  </span>
                  <span className="block truncate text-[13.5px] font-semibold tracking-tight text-foreground">
                    {stage.title}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Synchronized Stage Breakdown Panel */}
        <motion.div
          key={activeStage.id}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.24, ease: 'easeOut' }}
          role="tabpanel"
          data-interactive-surface=""
          data-spotlight=""
          className="mt-5 grid grid-cols-1 gap-5 rounded-xs border border-line bg-[color-mix(in_srgb,var(--theme-paper)_60%,transparent)] p-4 transition-colors duration-200 sm:p-6 lg:grid-cols-12"
        >
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <MonoLabel tone="accent">
                {messages.delivery.stageLabel} {activeStage.index}
              </MonoLabel>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                {messages.delivery.productionSpec}
              </span>
            </div>

            <h3 className="m-0 text-[1.4rem] font-[620] tracking-[-0.03em] text-foreground">
              {activeStage.title}
            </h3>

            <p className="m-0 max-w-[62ch] text-[14.5px] leading-[1.62] text-ink-soft">
              {activeStage.summary}
            </p>

            <ul className="m-0 grid list-none gap-2.5 border-t border-line pt-4 p-0">
              {activeStage.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[13.5px] leading-[1.55] text-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-primary-line"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-5 border-t border-line pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div>
              <MonoLabel tone="muted" className="block">
                {messages.delivery.deliverablesHeading}
              </MonoLabel>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {activeStage.stack.map((tool) => (
                  <span
                    key={tool}
                    className="inline-flex items-center gap-1.5 rounded-xs border border-line-strong/70 bg-surface-solid px-2.5 py-1 font-mono text-[11px] text-foreground"
                  >
                    <TechBrandIcon name={tool} size={13} />
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-line pt-4">
              <MonoLabel tone="muted" className="block">
                {messages.delivery.usedInHeading}
              </MonoLabel>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeStage.usedIn.map((project) => (
                  <span
                    key={project}
                    className="rounded-xs border border-primary-text/25 bg-accent-soft px-2.5 py-1 font-mono text-[10.5px] text-primary-text"
                  >
                    {project}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}
