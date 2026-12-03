# Portfolio & Control Plane — Current System Guide

This document describes the shipped application and its maintenance workflow. The source tree, Prisma schema, and verified content baseline are authoritative when implementation details change.

## Product

The portfolio is a bilingual public site and private content-management Control Plane for Sahabul Islam Sifat. The canonical origin is https://sahabulislamsifat.me. The application is deployed with Vercel, PostgreSQL, and Cloudflare R2.

Public routes:

- / — streamed home page, product and capability sections, video showcase, contact, and sticky project deck.
- /work and /work/[slug] — ten projects: five featured case studies and five archive builds.
- /story — biography chapters and supporting media.
- /resume — print-ready A4 résumé, skill tracks, and certificate previews.
- /links — contact and social profiles.
- /now — current focus and live GitHub activity.
- /notes and /notes/[slug] — published Markdown field notes.
- /robots.txt, /sitemap.xml, generated Open Graph/Twitter images, and generated SI app icons.

## Runtime and libraries

- Next.js 16.4.6 App Router with Turbopack development, React 19.3, and strict TypeScript.
- Tailwind CSS 4, Framer Motion, Lucide icons, and custom CSS tokens in src/app/globals.css.
- Prisma ORM 7 with @prisma/adapter-pg and PostgreSQL. The generated client lives in src/generated/prisma.
- Auth.js v5 Google OAuth for the owner-only Control Plane, with optional TOTP MFA.
- Cloudflare R2 object storage through the AWS S3 SDK and signed upload URLs; browser uploads require the bucket CORS policy.
- Three.js/WebGL and React Three Fiber support interactive 3D work.
- Next.js metadata APIs and next/og produce page metadata, dynamic Open Graph/Twitter cards, and SI favicon assets.

The active Prisma models are OwnerAuth, SiteConfig, Project, Experience, SkillTrack, Capability, Certificate, StoryChapter, NowEntry, FieldNote, ProfileLink, MediaAsset, VideoShowcase, PageView, and ActivityLog.

## Public experience

English and Bengali are supported on public pages and in the Control Plane. The locale provider avoids server/client locale mismatches, Bengali typography uses Hind Siliguri, and the shared footer has one locale switcher. Keep visible labels and accessible names localized together.

The home hero streams separately from deferred lower sections. Its desktop presentation includes a six-layer SYSTEM CONSOLE. The home and work index use a sticky project deck. Motion and WebGL experiences account for reduced-motion preferences and defer work when appropriate.

The public work index presents five flagship projects and five archive builds. Private or unavailable source repositories must not be presented as public links. Project details, live links, and repository links come from the verified baseline and database.

VideoShowcase entries can appear on the home page, work demos, project case studies, or story. Public videos autoplay silently when in view and avoid eager media loading.

Field Notes store Markdown content and publish BlogPosting JSON-LD. The résumé is print-ready for A4 paper. Certificate previews load lazily and support Google Drive or R2 assets. The GitHub profile sync reads the public @sahabulislamsifat profile with PostgreSQL fallback data. Contact includes the verified business WhatsApp link.

The public command palette opens with ⌘K. Its terminal uses the ~/sifat — zsh prompt and supports site navigation and portfolio commands.

## Control Plane

The owner-only Control Plane has bilingual navigation, editors, and status messages. Its dashboard and workspaces include:

- Command Overview with portfolio KPIs, a seven-day traffic spline, and the five most-visited routes.
- System & Analytics at /admin/telemetry, with runtime/CPU health and database, R2, and GitHub diagnostics.
- Analytics, infrastructure, media, activity history, and draft-versus-live changes.
- Identity, hero, story, experience, capabilities, projects, résumé, certificates, links, contact, SEO, and publishing editors.
- Field Notes management at /admin/notes; project and note editors include the R2 image picker.
- Video management at /admin/videos, with presigned MP4/WebM uploads up to 100 MB and inline poster/video previews.
- Image slots for Primary, Navbar, Story, Resume, Links, and OG Banner.
- Smart Auto-Sync for GitHub content, with draft/live review and publishing controls.

Edits are staged as drafts. Publishing updates live data, records activity, and invalidates relevant cached pages and sitemap entries. Keep review and publish as distinct steps.

## Data and request flow

prisma/schema.prisma defines persisted content. prisma/seed.ts and src/lib/verified-baseline.ts provide the verified starter content. Public read helpers live in src/lib/portfolio-data.ts and src/lib/public-pages-data.ts; shared copy and locale messages live under src/lib/i18n/.

The Prisma client is configured in src/lib/db.ts. Runtime database connections use the Prisma PostgreSQL driver adapter. Cached data helpers live in src/lib/portfolio-data.ts and src/lib/github.ts; publishing and synchronization invalidate their relevant tags and route paths. Review the installed Next.js documentation under node_modules/next/dist/docs/ before adding or changing caching APIs.

Admin pages are under src/app/admin; protected mutation endpoints are under src/app/api/admin. Request authorization is enforced in src/proxy.ts and the Auth.js configuration. Use the existing validation schemas in src/lib/validations.ts for external data and form payloads.

## Security, privacy, and search

- Google OAuth is limited to the configured owner email. TOTP is optional; its secret is encrypted at rest with AES-256-GCM using TOTP_ENCRYPTION_KEY.
- Unauthenticated /admin/* requests redirect to login; /api/admin/* requests return an authentication error. Admin responses carry X-Robots-Tag: noindex, nofollow, noarchive.
- Keep credentials in ignored .env.local files or deployment secret stores. .env.example contains placeholders only.
- Do not add private contact details, birth data, blood group, referee details, or other private personal information to public copy or committed documentation.
- Canonical metadata, robots rules, sitemap entries, and structured data are built from the canonical site origin and published content.

## Local setup

Use pnpm, which is pinned by pnpm-lock.yaml.

1. Install packages with pnpm install.
2. Copy .env.example to .env.local; fill only the credentials needed for local work.
3. Point DATABASE_URL to a designated non-production PostgreSQL database before using Prisma data commands.
4. Generate the client with pnpm exec prisma generate.
5. Apply the reviewed local schema with pnpm exec prisma db push.
6. Seed the designated local database with pnpm db:seed.
7. Start development with pnpm dev.

The seed uses stable identifiers and upserts verified baseline records. Still inspect the target database and seed diff first. Never point routine development commands at production. db push is a schema sync; it is not a substitute for a reviewed production migration plan.

Environment variables are documented in .env.example:

- PostgreSQL: DATABASE_URL.
- Auth.js and owner login: AUTH_SECRET, AUTH_URL, AUTH_TRUST_HOST, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, and OWNER_EMAIL.
- Optional TOTP encryption: TOTP_ENCRYPTION_KEY.
- Cloudflare R2: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, and R2_PUBLIC_BASE_URL.
- Canonical public origin: NEXT_PUBLIC_SITE_URL.
- Optional GitHub REST API rate-limit token: GITHUB_TOKEN.

## Deployment checklist

For Vercel, configure the production database and all required environment variables in the project settings. Set NEXT_PUBLIC_SITE_URL to https://sahabulislamsifat.me and register the matching Google OAuth callback at /api/auth/callback/google. Configure a dedicated R2 bucket, its public media hostname, and CORS for the application origin and signed PUT uploads. Keep preview environments on isolated non-production data and storage.

Before production schema changes, compare the Prisma schema with the target database and use the separately reviewed production database procedure. Do not run development seed commands against production. Confirm the canonical domain, OAuth callback, owner email, TOTP encryption key, R2 credentials and CORS, and optional GitHub token in the deployment environment. Never put secret values in this guide or in the repository.

## Verification commands

Run only the checks relevant to the change:

- Types: pnpm tsc --noEmit
- Lint: pnpm lint
- Unit suites: pnpm test:m2, pnpm test:m5, pnpm test:m6, and pnpm test:m7
- Next route type generation: pnpm exec next typegen
- Production build: pnpm build

pnpm build runs Prisma generation before the Next.js build. Browser, Lighthouse, and live database checks are separate checks; passing type, lint, or unit commands does not imply those checks passed.
