<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Repository Working Guide

## Product and source of truth

- This repository contains a bilingual public portfolio and private owner Control Plane. Canonical site origin: https://sahabulislamsifat.me.
- Use the current source, Prisma schema, and verified content baseline as the authority. The current system guide is docs/MASTER_PLAN.md.
- User-visible copy, route structure, and product features should describe shipped behavior. Do not invent links, employers, project outcomes, or public repositories.

## Stack and structure

- Package manager: pnpm. Framework: Next.js 16.4.6 App Router, React 19, strict TypeScript, and Tailwind CSS 4.
- Public route handlers and pages are in src/app/(public); owner pages are in src/app/admin; owner APIs are in src/app/api/admin.
- Reusable UI is under src/components. Shared server data helpers and verified copy are under src/lib. Locale dictionaries live in src/lib/i18n.
- Prisma schema is prisma/schema.prisma; seed is prisma/seed.ts; generated client is src/generated/prisma. Never hand-edit generated Prisma files.
- Keep server components by default. Add client boundaries for browser state, events, or browser-only APIs.

## Implementation conventions

- Preserve bilingual English/Bengali parity for public and admin labels, helper text, validation feedback, and accessible names. Use the existing locale provider and message dictionaries.
- Use existing CSS variables and component patterns from src/app/globals.css. Current card, tile, and control radii use compact 4px tokens, with 2px inner/small tokens. Keep fully rounded styles for true pills, circles, and status indicators.
- Validate form and route payloads with the schemas in src/lib/validations.ts. Keep database reads and writes behind existing data/service helpers.
- Preserve draft/live separation, publish invalidation, activity logging, and authentication boundaries.
- For server-side caching, read the installed Next.js guide for the specific API before using or changing it. Do not copy patterns from a different Next.js major version.
- Preserve reduced-motion behavior, accessible focus states, responsive layouts, and explicit image/video loading behavior.

## Data safety and secrets

- Before Prisma database commands, verify DATABASE_URL points at the specifically designated non-production database. Never seed, reset, migrate, or sync schema against production as routine development.
- Inspect schema and seed changes before applying them. Prefer the documented non-production db push and seed workflow in docs/MASTER_PLAN.md.
- Keep credentials in ignored .env.local or deployment secret storage. Never echo, commit, or add credentials to documentation.
- Public copy and docs must not expose private personal details, private addresses, birth data, blood group, or referee information.
- Keep admin route protection and noindex response headers intact.

## Verification

- Run targeted checks for the changed area. Available gates: pnpm exec next typegen, pnpm tsc --noEmit, pnpm lint, pnpm test:m2, pnpm test:m5, pnpm test:m6, pnpm test:m7, and pnpm build.
- pnpm build includes Prisma client generation. Browser, Lighthouse, database, and deployment checks are separate and must be reported only when actually run.
- Do not commit or push unless the user explicitly asks.
