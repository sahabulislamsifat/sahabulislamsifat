# **SAHABUL ISLAM SIFAT**

## **PERSONAL PORTFOLIO & CONTROL PLANE — WEB APPLICATION DEVELOPMENT MASTER PLAN**

Product Scope • UX/UI • Design System • Data Schema • System Architecture • Antigravity Roadmap • QA & Release

Version 1.2 \| 30 November 2026 \| [github.com/sahabulislamsifat](https://github.com/sahabulislamsifat) \| Phase 4 Verified & Hosting/Design Tokens Locked — Ready for Google Antigravity Milestone M1  
\|---\|---\|  
**ONE DIGITAL IDENTITY · SEVEN ACTIVE PUBLIC ROUTES · ONE PRIVATE CONTROL PLANE · FIVE VERIFIED FLAGSHIP PROJECTS · SEVEN ANTIGRAVITY MILESTONES**

**DOCUMENT STATUS \|** PHASE 4 VERIFIED · READY FOR ANTIGRAVITY MILESTONE M1 (`sahabulislamsifat` Workspace · `/plan` First)

CANONICAL LINKS \| Initial Launch Domain: [https\://sahabulislamsifat.web.app](https://sahabulislamsifat.web.app) (Firebase App Hosting · Custom Domain Later) · GitHub: [https\://github.com/sahabulislamsifat](https://github.com/sahabulislamsifat) · LinkedIn: [https\://linkedin.com/in/sahabulislamsifat](https://linkedin.com/in/sahabulislamsifat) · Facebook: [https\://facebook.com/sahabulislamsifat](https://facebook.com/sahabulislamsifat) · Agency: [https\://desitudio.netlify.app](https://desitudio.netlify.app)

**PURPOSE →** This document is the single-source-of-truth engineering and product blueprint for Sahabul Islam Sifat's Personal Portfolio and Private Control Plane web application. Version 1.2 locks Firebase App Hosting (https\://sahabulislamsifat.web.app on Cloud Run \+ Cloud CDN) paired with Prisma Postgres and Cloudflare R2, incorporates verified experience date ranges across all roles, establishes the global `rounded-sm` (`0.25rem`) corner radius standard, and specifies the `sahabulislamsifat` workspace `/plan` workflow for Google Antigravity Milestone M1. Every specification enforces strict factual integrity: 1:1 design and interaction parity with [sohelislamimran.com](https://sohelislamimran.com) (adapted to the locked rounded-sm surface standard) rebuilt cleanly from scratch on Sahabul Islam Sifat's modern stack, using exclusively verified personal information with zero placeholder copy and zero unused sections. Blueprint verification does not equal implementation completion or production release approval.

## **01 PRODUCT VISION & DELIVERY SCOPE**

**VISION →** Build a timeless, craft-driven Personal & Professional Portfolio paired with a private Control Plane CMS that acts as Sahabul Islam Sifat's primary digital identity across GitHub, LinkedIn, Facebook, client outreach, and engineering hiring pipelines—presenting real full-stack capability, multi-tenant product architecture, interactive 3D craft, and human clarity without exaggeration.

PERSONAL BRAND POSITIONING → Design-Minded Full-Stack Web Developer. Anchors credibility in production TypeScript, React, Next.js, Node.js/Express, Prisma, and PostgreSQL engineering while differentiating through intentional UI architecture, motion craft, and interactive 3D web experiences.

PERSONAL PHILOSOPHY (OPERATING SYSTEM FOR TONE & CRAFT) → "A positive spirit, learning from life, creating with purpose, and growing through every experience." Rather than appearing as decorative slogans, this philosophy governs editorial restraint: ego-free clarity (Positivity), honest skill tiering and a living /now page (Learning), typographic and interaction polish across real case studies (Creating), and a maintainable CMS-backed architecture built to evolve over years (Growing).

DESIGN & EXPERIENCE PARITY MANDATE → Replicate `sohelislamimran.com` 1:1 in visual architecture, layout geometry, typographic proportion, spacing rhythm, dual Light/Dark themes, 6-accent color switcher, floating pill navigation, ⌘K command palette \+ terminal sheet, bento overview, interactive showcases, printable A4 résumé, and frosted-glass Control Plane UI—standardized with our locked **`rounded-sm` (`0.25rem`)** card/surface radius and implemented entirely from scratch on Sahabul Islam Sifat's native stack (**Next.js App Router on Firebase App Hosting \[Cloud Run \+ Cloud CDN\], React, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Prisma, PostgreSQL, and Cloudflare R2**). Do not fork or clone the reference repository.

## **CORE PRODUCT & DELIVERY RULES**

**VERIFIED FACTS ONLY →** Every route, project card, experience role, experience date range, skill tier, and profile link is backed by Phase 4 owner-verified facts. Zero fabricated dates, metrics, client testimonials, certifications, or dummy copy may enter the codebase, seed scripts, or database.

**ZERO UNUSED SECTIONS & ZERO PLACEHOLDERS →** Any section or dashboard module from the reference site lacking verified personal content is permanently excluded from routes, navigation, Prisma schema, and Control Plane UI. Never ship empty states labeled "Coming soon", lorem ipsum, or placeholder cards.

MANDATORY ATOMIC STATE SEPARATION → Draft content edited inside the Control Plane is strictly isolated from `Live` public data (`SiteConfig.draftPayload` vs. SiteConfig.livePayload). Saving edits updates draft state only; public pages remain unchanged until the owner explicitly triggers Publish, which atomically promotes the draft revision, writes an audit entry, and fires Next.js On-Demand Revalidation (`revalidateTag('portfolio')`) across Cloud Run and Cloud CDN.

INDEPENDENT IDENTITY VS. AGENCY PRESENCE → DeSitudio Agency is featured accurately as entrepreneurial proof scoped strictly to Sahabul Islam Sifat's Partner & Web Design & Development Lead contribution, with clean outbound links to https\://desitudio.netlify.app. The portfolio remains an independent personal platform, never an agency sales funnel.

## **02 CURRENT PROJECT BASELINE & VERIFIED SCOPE (v1.2 LOCKED)**

## **VERIFIED OWNER IDENTITY & LAUNCH CONFIGURATION**

| Domain | Verified v1.2 Baseline |
| :---- | :---- |
| **Full Name & Handle** | Sahabul Islam Sifat (`@sahabulislamsifat`) |
| **Positioning Title** | Design-Minded Full-Stack Web Developer |
| **Location & Timezone** | Dhaka, Bangladesh (`GMT+6`) |
| **Launch Visual Identity** | Clean typographic circular monogram **`SI`** (`rounded-full`) at launch (portrait photo to be uploaded later via Control Plane Cloudflare R2 Media Library) |
| **Hosting Infrastructure** | **Firebase App Hosting** (Next.js App Router on Cloud Run \+ Cloud CDN) paired with **Prisma Postgres** and **Cloudflare R2** |
| **Target Launch Domain** | `https://sahabulislamsifat.web.app` first (custom domain to be connected post-launch) |
| **Public Contact Email** | `sahabulislamsifat@gmail.com` |
| **Verified Public Profiles** | GitHub ([github.com/sahabulislamsifat](https://github.com/sahabulislamsifat)), LinkedIn ([linkedin.com/in/sahabulislamsifat](https://linkedin.com/in/sahabulislamsifat)), Facebook ([facebook.com/sahabulislamsifat](https://facebook.com/sahabulislamsifat)) |
| **Strictly Private PII (Excluded)** | Personal phone/WhatsApp number and residential street address are permanently excluded from public pages, metadata, structured data, and seed files. |

## **VERIFIED EXPERIENCE ROLES & DATE RANGES**

| \# | Organization / Track | Verified Role Title | Verified Period | Scope & Governance |
| :---- | :---- | :---- | :---- | :---- |
| **01** | **Fly With Safety** | Partner & Technical Development Lead | **Aug 2025 – Present** | Full-stack travel platform architecture across Next.js, React, TypeScript, Express, Prisma, PostgreSQL, four-tier RBAC, Google OAuth, TOTP MFA, SSLCommerz payment verification workflows, and Zero-CLS UI. |
| **02** | **DeSitudio Agency** | Partner & Web Design & Development Lead | **Jun 2025 – Present** | Web design, frontend engineering, and Express/TypeScript/Prisma/PostgreSQL inquiry backend for the creative digital agency ([desitudio.netlify.app](https://desitudio.netlify.app)), collaborating with graphic design and video editing partners. |
| **03** | **Independent / Freelance Web Development** | Independent Full-Stack & Web Developer | **Dec 2015 – Present** | End-to-end web design, full-stack web application development, multi-tenant SaaS systems, and client builds from architecture through deployment. |

## **VERIFIED 3-TIER CAPABILITIES MATRIX**

| Proficiency Tier | Verified Technologies & Focus Areas |
| :---- | :---- |
| **Core Stack (Daily Use)** | `JavaScript` · `TypeScript` · `React` · `Next.js` · `Tailwind CSS` · `shadcn/ui` · `Node.js` · `Express.js` · `Prisma` · `PostgreSQL` · `REST APIs` · `Git` · `GitHub` |
| **Project Experience** | `MongoDB` · `Framer Motion` · `GSAP` · `Three.js` · `Headless & Custom CMS` · `Firebase` · `OAuth 2.0 / NextAuth` · `Zod` · `Payment Gateway Integration (SSLCommerz / Stripe)` |
| **Currently Exploring** | `3D Optimization & Shaders (GLTF / Draco / WebP)` · `AI Agent Workflows & Tooling` · `Entrepreneurship & Product Building` · `Continuous Cross-Disciplinary Learning` |

## **FIVE VERIFIED FLAGSHIP LAUNCH PROJECTS**

| \# | Project | Category | Verified Scope & Visibility Rules | Verified Links |
| :---- | :---- | :---- | :---- | :---- |
| **01** | **Fly With Safety** | `FULL_STACK` | Full-stack online travel platform architecture covering Next.js, React, TypeScript, Express, Prisma, PostgreSQL, four-tier RBAC, Google OAuth, TOTP MFA, SSLCommerz payment verification workflows, and Zero-CLS UI. Public case study highlights architecture and UI engineering without claiming live commercial flight/hotel ticketing. | Live: [flywithsafety.com](https://flywithsafety.com) · GitHub: Private (omit repo button) |
| **02** | **Anticyber** *(formerly Hyperlast)* | `INTERACTIVE_3D` | 60fps interactive 3D sneaker showcase (`EX-01 Solar Stride`, `EX-02 Amethyst Exosole`, `EX-03 Luminous Velocity`, `EX-04 Emerald Exosole`) built with Next.js, Three.js, React Three Fiber, Drei, GSAP ScrollTrigger, Draco/WebP `.glb` optimization, and 360° orbit inspection on a pure-black stage. | Live: [anticyber.netlify.app](https://anticyber.netlify.app) · GitHub: [github.com/sahabulislamsifat/anticyber](https://github.com/sahabulislamsifat/anticyber) |
| **03** | **DeSitudio Agency** | `AGENCY` | Creative digital agency web platform and Express/TypeScript/Prisma/PostgreSQL backend architecture, scoped strictly to Sahabul Islam Sifat's Partner & Web Design & Development Lead contribution. | Live: [desitudio.netlify.app](https://desitudio.netlify.app) · GitHub: [github.com/sahabulislamsifat/de-studio](https://github.com/sahabulislamsifat/de-studio) |
| **04** | **SoloBids** | `FULL_STACK` | Full-stack web application built under the `PlantStore` repository delivering authenticated listings, interactive bidding workflows, and role-aware user dashboards (distinct from the Real-Estate Bidding SaaS). | Live: [solo-bids-client.vercel.app](https://solo-bids-client.vercel.app) · GitHub: [github.com/sahabulislamsifat/PlantStore](https://github.com/sahabulislamsifat/PlantStore) |
| **05** | **Real-Estate Bidding SaaS Platform** | `FULL_STACK` | Subscription-based multi-tenant SaaS where merchants create property listings, connect custom domains, and run live property auctions/bids directly on their branded websites, governed by **Super Admin**, **Admin**, and **Merchant** roles. Presented as an architecture & system design case study. | Private / Unpublished (omit live & repo buttons) |

## **LOCKED PHASE 4 EDITORIAL COPY BASELINE**

All launch copy for **Home Hero** (*"Building thoughtful web systems \[from interface to infrastructure.\]"*), **6-Layer Isometric Stack** (`01 Interface`, `02 Motion & 3D`, `03 API`, `04 Access`, `05 Data`, `06 Release`), **Story Chapters (`01 / 04`)**, **5 Project Case Studies**, **Path Experience (with verified date ranges)**, **3-Tier Capabilities**, **Now (`/now`)**, and **Profile Links** are finalized in the Phase 4 Content Verification package and feed the Milestone M2 Prisma seed script verbatim without placeholders.

## **PERMANENTLY EXCLUDED REFERENCE MODULES (PRUNED FROM v1.2)**

| Reference Module (sohelislamimran.com) | Disposition | Engineering Rationale |
| :---- | :---- | :---- |
| **Client Testimonials / Pull-Quote Band** | **PERMANENTLY EXCLUDED** | No verified client quotes supplied; prevents decorative filler. |
| **Credentials & Certifications Module** | **PERMANENTLY EXCLUDED** | Omitted from public UI, `/resume`, Prisma schema, and Control Plane sidebar. |
| **Field Notes / Blog (`/notes`) & RSS Feed** | **PERMANENTLY EXCLUDED** | Avoids empty blog routes or dead ends; no `Post` table created in v1.2. |
| **Cloudflare Workers CPU / D1 Infrastructure Telemetry** | **PERMANENTLY EXCLUDED** | Architecture uses Firebase App Hosting (Cloud Run \+ Cloud CDN) \+ Prisma Postgres \+ R2; unbacked Cloudflare Workers/D1 charts are excluded and replaced on Overview with real first-party `PageView` traffic data. |

## **03 FUNCTIONAL REQUIREMENTS & USER JOURNEYS**

## **ACTIVE PUBLIC ROUTES & VISITOR JOURNEYS**

| Route | Purpose | Primary Visitor Journey & Core Components |
| :---- | :---- | :---- |
| **`/` (Home)** | Primary identity & craft showcase | Top utility strip (`Send a request` signal trace \+ `Pull apart` toggle) → Hero split grid \+ Interactive 6-Layer Isometric Stack & `rounded-sm` Layer Inspector → Section 01 `AT A GLANCE` 2x2 `rounded-sm` Bento Overview \+ live Dhaka clock \+ embedded Mini-Terminal → Section 02 `WORK` 5 bespoke `rounded-sm` schematic showcase cards → Section 03 `PATH` sticky-stack expandable timeline with verified date ranges → Section 04 `ALL 6 IN PLACE` interactive "Pull-Out Supports" architecture demo → Section 05 `CONTACT` split card with one-click email copy → Full-width wordmark footer. |
| **`/work`** | Selected Work index | Filter bar scoped exclusively to active categories (`All work`, `Full-Stack`, `Interactive 3D`, `Agency`), architectural layer chips, and bespoke `rounded-sm` miniature SVG/UI schematic cards for the 5 verified projects. |
| **`/work/[slug]`** | Project case study | Structured engineering breakdown (`fly-with-safety`, `anticyber`, `desitudio`, `solobids`, `real-estate-bidding-saas`) showing overview, exact role and contribution, architecture layers touched, technical challenges and solutions, stack tags, R2 visual previews (when uploaded), and conditional live/repo buttons (shown only where public URLs exist). |
| **`/story`** | Editorial narrative & philosophy | Sticky left depth navigator (`01 / 04`) paired with right editorial chapters (*01 Who I Am*, *02 The Craft*, *03 Entrepreneurship*, *04 How I Grow*) and `rounded-sm` pullout reflection cards (*"What stayed with me"*). |
| **`/resume`** | Printable A4 Résumé | Dynamically rendered from live PostgreSQL records (Identity, verified Experience with exact date ranges `Aug 2025 – Present`, `Jun 2025 – Present`, `Dec 2015 – Present`, 5 Projects, 3-Tier Capabilities) with `Save as PDF` trigger and crisp `@media print` A4 pagination—no References or Certifications blocks. |
| **`/links`** | Self-hosted bio hub | Left sticky `rounded-sm` profile card (`rounded-full` `SI` monogram, `Copy email`, `Share`) paired with right featured cards (`Portfolio`, `Email`) and categorized verified outbound links (`GitHub`, `LinkedIn`, `Facebook`, `DeSitudio Agency`, `Fly With Safety`, `Anticyber`). |
| **`/now`** | Living current focus | Lightweight timestamped snapshot of active `Building`, `Exploring`, and `Growing` entries linked from the Footer (`MORE`) and `⌘K` Command Palette so the top pill nav maintains exact 4-item balance. |

## **GLOBAL INTERACTIVE CHROME**

**FLOATING PILL NAVIGATION (`z-50`, fixed top `16px`) →** Centered `rounded-full` frosted glass container (`height: 46px`, `backdrop-filter: blur(16px)`). Left: `28px` circular (`rounded-full`) `SI` monogram (or uploaded R2 portrait) linking to `/`. Center: `Work`, `Story`, `Résumé`, `Links` with Framer Motion `layoutId` active pill highlight. Right: `Search ⌘K` trigger \+ circular `Theme/Accent` popover button.

⌘K COMMAND PALETTE \+ INTERACTIVE TERMINAL SHEET → Centered max-w-\[580px\] rounded-sm modal supporting instant fuzzy navigation across `PAGES`, `PROJECTS` (all 5 verified builds), `APPEARANCE` (Light/Dark/Auto \+ 6 Accents), `ACTIONS` (`Open terminal`, `Copy email`), and PROFILES. Selecting \>\_ Terminal (or pressing /) switches into an interactive command shell supporting help, whoami, stack, work, now, contact, theme, clear, and `esc` to exit.

## **HOME PAGE SIGNATURE INTERACTIVE SPECIFICATIONS**

INTERACTIVE 6-LAYER ISOMETRIC STACK & LIVE TRACE INSPECTOR → Maps 1:1 to Sahabul Islam Sifat's real full-stack layers: 01 Interface, 02 Motion & 3D, 03 API, 04 Access, 05 Data, 06 Release. Hovering or clicking any isometric plate elevates it (translateY(-6px)), activates its accent border, and updates the adjacent rounded-sm Layer Inspector panel with real stack badges and 3-row tabular mono trace details. `Send a request` animates a pulse cascading layers 01 → 06; Pull apart expands vertical plate separation.

**FIVE BESPOKE PROJECT SCHEMATIC CARDS (`rounded-sm` FRAMES) →** Replace repetitive static browser screenshots with five tailored interactive vector/UI miniature schematics:

* *Fly With Safety (`booking`):* Flight booking state flow \+ SSLCommerz verification & TOTP security status indicator.  
* *Anticyber (`sneaker3d`):* Minimal pure-black wireframe sneaker-orbit & 5-stage scroll progression schematic.  
* *DeSitudio Agency (`agency`):* Clean editorial studio grid & layout frame schematic.  
* *SoloBids (`marketplace`):* Authenticated listing discovery & interactive bid status workflow schematic.  
* *Real-Estate Bidding SaaS Platform (`bidding`):* Multi-tenant custom-domain property auction & live bid ticker schematic.

**INTERACTIVE "PULL-OUT SUPPORTS" ARCHITECTURE DEMO →** Full-width `rounded-sm` elevated surface displaying a horizontal `Your product` beam resting on 6 vertical engineering pillars (`Interface`, `Motion & 3D`, `API & Payments`, `Auth & RBAC`, `Data`, `Releases`) with a `rounded-full` status badge (`Everything works` in emerald). Clicking any pillar slides it downward (`y: 42`), tilts the product beam (`±1.4deg`), flips the status pill to `Something's wrong`, explains the concrete failure mode prevented by that layer, and exposes a Put \[pillar\] back reset control.

## **PRIVATE CONTROL PLANE CMS WORKFLOWS (`/admin`)**

**PUBLISHING LIFECYCLE →** `Edit Module` → `Client & Zod Validation` → `Save Draft` (`SiteConfig.draftPayload` updated; `hasUnpublished = true`; top status pill flips to `Unsaved` / `Draft r{n}`) → `Review Changes (/admin/changes)` side-by-side Draft vs. Live diff → `Click ↑ Publish` (`POST /api/admin/publish` atomically copies `draftPayload` to `livePayload`, increments `liveRevision`, clears `hasUnpublished`, writes `ActivityLog`, and executes `revalidateTag('portfolio')` across Firebase App Hosting Cloud Run \+ Cloud CDN).

ACTIVE CONTROL PLANE WORKSPACES (14 ROUTES — ZERO UNUSED TABS) → Overview (/admin, rolling 24h/7d/30d first-party `PageView` area chart with `Chart / Table` toggle \+ Top Routes \+ Recent Activity), `Media Library` (`/admin/media`), `Site & SEO` (`/admin/seo`), `Identity` (`/admin/identity`), `Home Hero` (`/admin/hero`), `Story & Now` (`/admin/story`), `Contact` (`/admin/contact`), `Résumé` (`/admin/resume`), `Projects` (`/admin/projects`), `Experience` (`/admin/experience`), `Capabilities` (`/admin/capabilities`), `Profile Links` (`/admin/links`), `Changes` (`/admin/changes`), and `Activity` (`/admin/activity`).

## **04 IDENTITY, ACCESS SECURITY & PRIVACY GOVERNANCE**

**SECURITY MODEL →** Single-owner privileged Control Plane with public read-only portfolio endpoints. No multi-tenant user registration, no public sign-up flows, and no shared credentials.

## **AUTHENTICATION & AUTHORIZATION CONTROLS**

| Security Layer | Mandatory Implementation Standard |
| :---- | :---- |
| **Owner Authentication** | Auth.js (NextAuth v5) or Better Auth configured with Google OAuth (and optional GitHub OAuth) strictly allow-listed to `sahabulislamsifat@gmail.com` against `OwnerAuth.email`—registered production OAuth callback URL: `https://sahabulislamsifat.web.app/api/auth/callback/google` (local development: `http://localhost:3000/api/auth/callback/google`). Any non-owner account is rejected with `403 Forbidden` before session issuance. |
| **Optional TOTP 2FA** | Supported via `OwnerAuth.totpEnabled` and AES-256-GCM encrypted `totpSecret` at rest using server-only `TOTP_ENCRYPTION_KEY`. When enabled, `/admin` access requires a verified TOTP challenge before unlocking mutations. |
| **Server-Side Enforcement** | Next.js `middleware.ts` protects `/admin/*` (excluding `/admin/login`), AND every Route Handler / Server Action under `/api/admin/*` independently verifies session identity and owner email server-side. UI hiding is never treated as authorization. |
| **Session Hygiene & Proxy Trust** | `HttpOnly`, `Secure` (production), `SameSite=Lax` signed cookies with bounded session expiry, explicit sign-out invalidation, and `AUTH_TRUST_HOST=true` configured cleanly for Cloud Run / Firebase App Hosting reverse-proxy forwarding. |
| **Input & Origin Validation** | All admin mutations validate payloads via strict `Zod` schemas (`src/lib/validations.ts`) and reject malformed types or unexpected keys. CSRF origin checks and lightweight IP/window rate limiting protect `/admin/login` and `/api/track`. |

## **SECRET HANDLING & PII GOVERNANCE**

**SECRET HANDLING →** Zero real passwords, OAuth client secrets, database connection strings, TOTP encryption keys, or Cloudflare R2 credentials may ever be committed to Git, embedded in `apphosting.yaml` in plain text, embedded in this master plan, logged to stdout, or exposed via NEXT\_PUBLIC\_\* variables. All production secrets are injected exclusively via **Google Cloud Secret Manager** referenced by secret name in `apphosting.yaml`.

**STRICT PII PROTECTION →** Public exposure is limited exclusively to `sahabulislamsifat@gmail.com`, city/country (`Dhaka, Bangladesh`), and verified public profiles (`GitHub`, `LinkedIn`, `Facebook`, `DeSitudio Agency`, `Fly With Safety`, `Anticyber`, `SoloBids`). Personal phone/WhatsApp numbers and residential street addresses are permanently prohibited across public UI, /resume, Open Graph tags, JSON-LD structured data, and repository seed files.

**COOKIE-FREE ANALYTICS PRIVACY →** First-party `PageView` tracking sets zero browser cookies, stores zero IP addresses, strips all query strings from referrers (retaining hostname only), and records only non-identifying route path and coarse device class.

## **05 UX/UI BLUEPRINT & DESIGN SYSTEM TOKENS**

**VISUAL ARCHITECTURE →** Dual art-directed Light and Dark themes (never inverted as an afterthought) paired with 6 user-selectable accents (`Cobalt`, `Sky`, `Azure`, `Tangerine`, `Violet`, `Mint`). Default theme prioritizes dark-minimal aesthetics (`dark` \+ `sky`), instantly switchable via the floating Theme popover or ⌘K.

GLOBAL CORNER RADIUS STANDARD (LOCKED IN v1.2) → Set \--radius: 0.25rem (rounded-sm) globally across all project showcase cards, schematic preview frames, bento grid cards, layer inspector panels, inputs, modals, shadcn/ui controls, and Control Plane dashboard cards—replacing rounded-2xl and rounded-3xl everywhere. Reserve **`rounded-full`** exclusively for the **floating pill navbar**, **status indicator pills/dots**, and the **circular `SI` monogram avatar**.

## **DESIGN TOKENS (`src/app/globals.css`)**

```
/* =========================================================
   TYPOGRAPHY & GLOBAL RADIUS STANDARD
   Primary Sans: Geist Sans (display + editorial body)
   Monospace:    Geist Mono (tabular-nums for metrics, logs, eyebrows)
   Radius:       --radius: 0.25rem (rounded-sm) globally;
                 rounded-full reserved strictly for floating pill nav,
                 status indicator pills/dots, and circular SI avatar.
   ========================================================= */

:root,
[data-theme="light"] {
  /* Global Radius Token */
  --radius: 0.25rem;

  /* Public Portfolio Surfaces */
  --bg-canvas: #ffffff;
  --bg-subtle: #f7f8fa;
  --bg-surface: #ffffff;
  --bg-surface-hover: #f3f5f8;
  --bg-glass: rgba(255, 255, 255, 0.78);

  /* Control Plane Atmospheric Frosted Glass (Light) */
  --admin-bg-gradient: radial-gradient(circle at 15% 10%, #e4effd 0%, #f1f5fb 48%, #f7f9fc 100%);
  --admin-sidebar-bg: rgba(246, 249, 253, 0.82);
  --admin-card-bg: rgba(255, 255, 255, 0.76);
  --admin-card-border: rgba(15, 23, 42, 0.08);

  /* Typography */
  --text-primary: #0b0f17;
  --text-secondary: #525b6a;
  --text-muted: #848e9e;

  /* Borders & Elevation */
  --border-subtle: rgba(15, 23, 42, 0.08);
  --border-strong: rgba(15, 23, 42, 0.14);
  --shadow-pill: 0 8px 30px rgba(15, 23, 42, 0.08);
  --shadow-card: 0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px rgba(15, 23, 42, 0.05);
}

[data-theme="dark"] {
  /* Public Portfolio Surfaces */
  --bg-canvas: #07090d;
  --bg-subtle: #0c1017;
  --bg-surface: #0f141d;
  --bg-surface-hover: #151c28;
  --bg-glass: rgba(13, 17, 24, 0.78);

  /* Control Plane Obsidian Glass (Dark) */
  --admin-bg-gradient: radial-gradient(circle at 20% 0%, #101826 0%, #090c12 55%, #06080c 100%);
  --admin-sidebar-bg: rgba(12, 16, 23, 0.88);
  --admin-card-bg: rgba(17, 22, 31, 0.72);
  --admin-card-border: rgba(255, 255, 255, 0.08);

  /* Typography */
  --text-primary: #f4f6fa;
  --text-secondary: #98a2b3;
  --text-muted: #646f82;

  /* Borders & Elevation */
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-strong: rgba(255, 255, 255, 0.16);
  --shadow-pill: 0 12px 36px rgba(0, 0, 0, 0.45);
  --shadow-card: 0 1px 0 rgba(255, 255, 255, 0.04) inset, 0 16px 40px rgba(0, 0, 0, 0.35);
}

/* 6 Selectable Accent Themes */
[data-accent="cobalt"]    { --accent: #2563eb; --accent-soft: rgba(37, 99, 235, 0.14); --accent-fg: #ffffff; }
[data-accent="sky"]       { --accent: #0ea5e9; --accent-soft: rgba(14, 165, 233, 0.15); --accent-fg: #04121b; }
[data-accent="azure"]     { --accent: #3b82f6; --accent-soft: rgba(59, 130, 246, 0.15); --accent-fg: #ffffff; }
[data-accent="tangerine"] { --accent: #f97316; --accent-soft: rgba(249, 115, 22, 0.15); --accent-fg: #ffffff; }
[data-accent="violet"]    { --accent: #8b5cf6; --accent-soft: rgba(139, 92, 246, 0.15); --accent-fg: #ffffff; }
[data-accent="mint"]      { --accent: #10b981; --accent-soft: rgba(16, 185, 129, 0.15); --accent-fg: #031912; }
```

## **TYPOGRAPHIC SCALE, LAYOUT & MOTION SAFEGUARDS**

**TYPOGRAPHIC SCALE →**

* **Display Hero:** `clamp(2.75rem, 5.4vw, 4.75rem)`, weight `700`, tracking `-0.04em`, line-height `1.02`.  
* **Section Headline:** `clamp(2rem, 3.6vw, 3.25rem)`, weight `700`, tracking `-0.035em`, line-height `1.08`.  
* **Section Eyebrow:** `11px` Geist Mono, uppercase, tracking `0.14em`, `var(--text-muted)` with numbered prefix (`01 · AT A GLANCE`, `02 · WORK`, `03 · PATH`, `04 · CONTACT`).  
* **Editorial Body Prose:** `15.5px`–`16.5px`, line-height `1.65`, max-width `62ch`.  
* **Footer Architectural Wordmark:** Edge-to-edge muted gradient display type (`clamp(3.2rem, 10.5vw, 9.5rem)`) reading **Sahabul Islam Sifat**.

**LAYOUT & CONTROL PLANE GEOMETRY →** Public container centered at `max-w-[1160px]` (`px-5 sm:px-8`) with `py-24 lg:py-32` vertical rhythm. Control Plane renders a fixed collapsible left sidebar (248px desktop / 64px rail) beside a floating `52px` top status bar (`Draft r{n}` · `Synced` · `Live r{n}` · `Live hits` · `Search ⌘K` · `Save` · `↑ Publish`) over frosted **`rounded-sm`** surface cards, inputs, and modals.

ZERO-FOUC HYDRATION → Inline a lightweight blocking \<script\> inside root \<head\> (src/app/layout.tsx) that reads persisted theme and accent preferences (with system fallback for Auto) and writes `data-theme` and `data-accent` onto `<html>` prior to first paint, preventing light/dark flash on reload.

ANIMATION PHYSICS & ACCESSIBILITY → Standardize interactive springs at `stiffness: 320, damping: 30, mass: 0.8`. Animate GPU-composited properties only (transform, opacity, filter). Render the Hero Isometric Stack with crisp CSS/SVG 3D transforms (rotateX(55deg) rotateZ(-45deg)) rather than heavy WebGL bundles on `/`. Wrap the application in `<MotionConfig reducedMotion="user">` and enforce `@media (prefers-reduced-motion: reduce)` CSS fallbacks.

## **06 LEAN DOMAIN & DATA MODEL**

SCHEMA DISCIPLINE → Strictly active models only. Every table directly backs a shipped public route or Control Plane workspace. No speculative Post, Testimonial, or Credential models exist in v1.2.

## **ACTIVE PRISMA POSTGRESQL SCHEMA (`prisma/schema.prisma`)**

```
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum ProjectCategory {
  FULL_STACK
  INTERACTIVE_3D
  AGENCY
}

enum SkillTier {
  CORE_STACK
  PROJECT_EXPERIENCE
  CURRENTLY_EXPLORING
}

model OwnerAuth {
  id          String   @id @default(cuid())
  email       String   @unique
  totpEnabled Boolean  @default(false)
  totpSecret  String?  // AES-256-GCM encrypted at rest
  updatedAt   DateTime @updatedAt
}

// Atomic Draft/Live single-row configuration snapshot
model SiteConfig {
  id             String   @id @default("primary")
  draftRevision  Int      @default(1)
  liveRevision   Int      @default(1)
  hasUnpublished Boolean  @default(false)
  draftPayload   Json     // Identity, SEO, Hero, 6 Stack Layers, Contact, Resume meta
  livePayload    Json     // Read exclusively by cached public routes
  publishedAt    DateTime @default(now())
  updatedAt      DateTime @updatedAt
}

model Project {
  id             String          @id @default(cuid())
  slug           String          @unique
  title          String
  tagline        String
  overview       String
  role           String
  category       ProjectCategory
  statusLabel    String          // e.g., "Engineered Platform", "Live", "Shipped", "Architecture Case Study"
  previewVariant String          // "booking" | "sneaker3d" | "agency" | "marketplace" | "bidding"
  liveUrl        String?
  repoUrl        String?
  techStack      String[]
  layersTouched  String[]        // ["Interface", "Motion & 3D", "API", "Access", "Data", "Release"]
  caseStudyMd    String          @db.Text
  featured       Boolean         @default(true)
  isPublished    Boolean         @default(true)
  sortOrder      Int             @default(0)
  coverMediaId   String?
  coverMedia     MediaAsset?     @relation(fields: [coverMediaId], references: [id], onDelete: SetNull)
  updatedAt      DateTime        @updatedAt
}

model Experience {
  id            String   @id @default(cuid())
  organization  String
  role          String
  location      String?
  periodLabel   String   // Verified v1.2 ranges: "Aug 2025 – Present" | "Jun 2025 – Present" | "Dec 2015 – Present"
  summary       String
  highlights    String[]
  techStack     String[]
  layersTouched String[]
  isCurrent     Boolean  @default(false)
  showOnResume  Boolean  @default(true)
  sortOrder     Int      @default(0)
  updatedAt     DateTime @updatedAt
}

model Capability {
  id        String    @id @default(cuid())
  name      String
  tier      SkillTier
  category  String    // "Frontend" | "Motion & 3D" | "Backend & Data" | "Tools & Exploration"
  sortOrder Int       @default(0)
}

model StoryChapter {
  id            String   @id @default(cuid())
  chapterNumber Int      @unique
  eyebrow       String
  title         String
  bodyMd        String   @db.Text
  takeawayLabel String   @default("What stayed with me")
  takeawayQuote String
  updatedAt     DateTime @updatedAt
}

model NowEntry {
  id        String   @id @default(cuid())
  bucket    String   // "Building" | "Exploring" | "Growing"
  title     String
  detail    String
  sortOrder Int      @default(0)
  updatedAt DateTime @updatedAt
}

model ProfileLink {
  id          String  @id @default(cuid())
  label       String
  handle      String
  description String
  url         String
  category    String  // "Work" | "Social"
  iconKey     String  // "github" | "linkedin" | "facebook" | "globe" | "mail"
  featured    Boolean @default(false)
  sortOrder   Int     @default(0)
}

model MediaAsset {
  id        String    @id @default(cuid())
  key       String    @unique // Cloudflare R2 object key
  url       String
  filename  String
  mimeType  String
  sizeBytes Int
  width     Int?
  height    Int?
  altText   String?
  createdAt DateTime  @default(now())
  projects  Project[]
}

model PageView {
  id        String   @id @default(cuid())
  path      String
  referrer  String?  // Hostname only, no query params
  device    String?  // "desktop" | "mobile"
  createdAt DateTime @default(now())

  @@index([createdAt])
  @@index([path, createdAt])
}

model ActivityLog {
  id        String   @id @default(cuid())
  action    String   // "SAVE_DRAFT" | "PUBLISH_LIVE" | "UPLOAD_MEDIA" | "UPDATE_PROJECT"
  target    String   // e.g., "Hero", "Project: Anticyber"
  summary   String
  createdAt DateTime @default(now())

  @@index([createdAt])
}
```

## **CLOUDFLARE R2 MEDIA UPLOAD BOUNDARY**

**PRESIGNED DIRECT UPLOAD FLOW →** Owner selects asset in `/admin/media` → client calls `POST /api/admin/media/presign` (owner-authorized, validates allowed MIME types `image/webp`, `image/png`, `image/jpeg`, `image/avif`, `image/svg+xml` and max file size `<= 5 MB`) → server generates short-lived S3-compatible presigned `PUT` URL (`60s` expiry) with collision-safe key (`media/{yyyy}/{mm}/{cuid}-{slug}. {ext}`) → browser uploads directly to R2 (bypassing Cloud Run request body overhead) → client confirms metadata persistence into MediaAsset \+ ActivityLog. Deleting an asset removes the R2 object first, then deletes the MediaAsset row (Project.coverMediaId safely cascades to NULL).

## **07 SYSTEM ARCHITECTURE & CACHING**

## **LAYERED FULL-STACK ARCHITECTURE**

```
PUBLIC VISITORS (/, /work, /story, /resume, /links, /now)     OWNER (/admin/*)
                        │                                            │
                        ▼ HTTPS (Cloud CDN + ISR Cached)             ▼ HTTPS + OAuth Allow-List (+ TOTP)
      ┌────────────────────────────────────────────────────────────────────────────┐
      │   NEXT.JS APP ROUTER ON FIREBASE APP HOSTING (Cloud Run + Cloud CDN)       │
      │   Canonical Launch Origin: https://sahabulislamsifat.web.app               │
      │                                                                            │
      │   [src/lib/portfolio-data.ts]                [src/app/api/admin/*]         │
      │   unstable_cache(tags: ['portfolio'])        Zod-validated CRUD + Publish  │
      │   Reads livePayload + published entities     Calls revalidateTag('portfolio')
      │                                                                            │
      │   [POST /api/track]                          [POST /api/admin/media/presign]
      │   Cookie-free PageView beacon                Short-lived R2 Presigned PUT  │
      └──────────────────────────┬─────────────────────────────────┬───────────────┘
                                 │ Prisma ORM                      │ S3 API
                                 ▼                                 ▼
                    PRISMA POSTGRESQL (Source of Truth)     CLOUDFLARE R2 (Media)
```

## **CACHING & ON-DEMAND REVALIDATION STRATEGY**

**PUBLIC READ PERFORMANCE ON FIREBASE APP HOSTING →** All public route data queries flow exclusively through `src/lib/portfolio-data.ts`, wrapped in Next.js `unstable_cache` with tag `['portfolio']`. Firebase App Hosting pairs Cloud Run SSR with Cloud CDN edge caching so public routes serve fast cached HTML/RSC responses without hitting PostgreSQL on every visitor request.

ATOMIC PUBLISH & CACHE INVALIDATION → Executing `POST /api/admin/publish`:

1. Verifies owner session (and TOTP status if enabled).  
2. Runs a Prisma transaction copying `draftPayload` → `livePayload`, incrementing `liveRevision`, setting `hasUnpublished = false`, updating `publishedAt`, and inserting a `PUBLISH_LIVE` entry into `ActivityLog`.  
3. Invokes `revalidateTag('portfolio')` plus targeted `revalidatePath` calls (`/`, `/work`, `/story`, `/resume`, `/links`, `/now`) so Next.js invalidates the Cloud Run data/full-route cache and Cloud CDN serves updated pages immediately.

**FIRST-PARTY COOKIE-FREE TELEMETRY (`POST /api/track`) →** A lightweight client beacon fires once per route navigation (skipping `/admin*`, `localhost`, and known bot user-agents), sending `{ path, referrerHost, device }` via `navigator.sendBeacon` (with `fetch` keepalive fallback) to insert an anonymous `PageView` row. Drives the Control Plane Overview 24h/7d/30d area chart (`Chart / Table` toggle) and `Top Routes` breakdown with zero third-party scripts and zero cookies.

## **CANONICAL REPOSITORY STRUCTURE (`sahabulislamsifat/`)**

```
sahabulislamsifat/
├── apphosting.yaml                 # Firebase App Hosting runtime config & Cloud Secret Manager bindings
├── prisma/
│   ├── schema.prisma               # 11 active models only
│   └── seed.ts                     # Idempotent Phase 4 verified seed (with verified experience dates)
└── src/
    ├── app/
    │   ├── (public)/
    │   │   ├── layout.tsx          # FloatingPillNav, CommandPalette, Footer, PageViewBeacon
    │   │   ├── page.tsx            # Home (ISR + revalidateTag('portfolio'))
    │   │   ├── work/
    │   │   │   ├── page.tsx        # Filterable Work Index (5 verified projects)
    │   │   │   └── [slug]/page.tsx # Project Case Study Detail
    │   │   ├── story/page.tsx      # Sticky-sidebar chaptered narrative (01 / 04)
    │   │   ├── resume/page.tsx     # Printable A4 Résumé
    │   │   ├── links/page.tsx      # Self-hosted Bio & Links Hub
    │   │   └── now/page.tsx        # Current Focus Snapshot
    │   ├── admin/
    │   │   ├── login/page.tsx      # Owner OAuth + optional TOTP
    │   │   ├── layout.tsx          # Frosted Sidebar + Floating Top Status/Publish Bar
    │   │   ├── page.tsx            # Overview + PageView Area Chart (Chart / Table)
    │   │   ├── media/page.tsx      # Cloudflare R2 Media Library
    │   │   ├── seo/page.tsx
    │   │   ├── identity/page.tsx
    │   │   ├── hero/page.tsx
    │   │   ├── story/page.tsx      # Story Chapters + Now Entries
    │   │   ├── contact/page.tsx
    │   │   ├── resume/page.tsx
    │   │   ├── projects/page.tsx
    │   │   ├── experience/page.tsx
    │   │   ├── capabilities/page.tsx
    │   │   ├── links/page.tsx
    │   │   ├── changes/page.tsx    # Draft vs. Live Diff Viewer
    │   │   └── activity/page.tsx   # Audit Trail
    │   ├── api/
    │   │   ├── auth/[...nextauth]/route.ts
    │   │   ├── track/route.ts
    │   │   └── admin/
    │   │       ├── publish/route.ts
    │   │       └── media/presign/route.ts
    │   ├── sitemap.ts
    │   └── robots.ts
    ├── components/
    │   ├── chrome/                 # FloatingPillNav, ThemeAccentPopover, CommandPalette, TerminalSheet, SiteFooter
    │   ├── home/                   # HeroStackIsometric, LayerInspectorCard, BentoOverview, MiniTerminal,
    │   │                           # WorkShowcaseCard, SchematicPreview (5 custom renderers),
    │   │                           # PathTimeline, ArchitecturePillarsDemo, ContactSplitCard
    │   ├── admin/                  # AdminSidebar, TopPublishBar, TrafficAreaChart, MediaGrid, DraftDiffViewer
    │   └── ui/                     # shadcn/ui primitives (--radius: 0.25rem / rounded-sm)
    └── lib/
        ├── db.ts                   # Prisma client singleton
        ├── portfolio-data.ts       # Cached public read layer (unstable_cache + 'portfolio' tag)
        ├── r2.ts                   # Cloudflare R2 S3Client + presigned URL utilities
        ├── auth.ts                 # Owner OAuth allow-list + TOTP encryption/verification
        ├── motion.ts               # Shared spring physics & GPU-only reveal variants
        └── validations.ts          # Zod schemas for all admin mutations
```

## **08 DEVELOPMENT ROADMAP (MILESTONES M1–M7)**

**DELIVERY MODEL →** Stage-gated execution inside **Google Antigravity** starting directly inside the **`sahabulislamsifat`** root folder by invoking **`/plan`** first. Phase 4 content verification and v1.2 hosting/design standards are LOCKED, clearing immediate execution of Milestone M1. No milestone advances until its objective verification gate passes.

| Milestone | Workstream & Concrete Scope | Objective Exit Gate (PASS Criteria) |
| :---- | :---- | :---- |
| **M1** | **Foundation, Tooling & Design Tokens (ACTIVE NEXT STEP — Start in `sahabulislamsifat` Root Folder & Run `/plan` First)** — Run `/plan` in Google Antigravity, then initialize Next.js App Router, React, strict TypeScript, Tailwind CSS v4, shadcn/ui, Framer Motion, Lucide React, `Geist Sans`/`Geist Mono`, `globals.css` dual-theme & 6-accent CSS tokens with `--radius: 0.25rem` (`rounded-sm`) globally (`rounded-full` strictly for pill nav, status pills/dots, and `SI` avatar), zero-FOUC `<head>` hydration script, and verification harness targeting `https://sahabulislamsifat.web.app`. | Light/Dark/Auto \+ all 6 accents persist across hard reload with zero FOUC; strict `rounded-sm` / `rounded-full` compliance verified; `pnpm tsc --noEmit`, `pnpm lint`, and `pnpm build` pass cleanly. |
| **M2** | **Database, Owner Auth & Cloudflare R2** — Author `prisma/schema.prisma` (11 active models), run initial migration against Prisma Postgres, build idempotent seed script populated with locked Phase 4 verified copy and exact experience dates (`Aug 2025 – Present`, `Jun 2025 – Present`, `Dec 2015 – Present`), implement owner allow-listed OAuth (`https://sahabulislamsifat.web.app/api/auth/callback/google`) \+ optional TOTP, middleware guard, and R2 presigned upload/delete helpers. | Migration & verified seed run idempotently; unauthenticated or non-owner requests to `/admin` and `/api/admin/*` return redirect/`403`; test upload and delete succeed on R2. |
| **M3** | **Public Chrome & Command Experience** — Build `FloatingPillNav` (`rounded-full` pill \+ `SI` monogram), `ThemeAccentPopover`, `rounded-sm` `CommandPalette (⌘K)` with integrated `TerminalSheet` (`help`, `whoami`, `stack`, `work`, `now`, `contact`, `theme`, `clear`), live `GMT+6` Dhaka clock, and full-width wordmark `SiteFooter`. | Keyboard shortcuts (`⌘K`, `Esc`, `/`), terminal commands, theme/accent persistence, and responsive mobile navigation pass manual and keyboard QA. |
| **M4** | **Home Page Signature Interactions** — Build top utility bar (`Send a request` \+ `Pull apart`), Hero split grid \+ `HeroStackIsometric` \+ `rounded-sm` `LayerInspectorCard`, `BentoOverview` \+ `MiniTerminal`, 5 bespoke `rounded-sm` `SchematicPreview` Work cards (`booking`, `sneaker3d`, `agency`, `marketplace`, `bidding`), `PathTimeline` (with verified date ranges), `ArchitecturePillarsDemo`, and `ContactSplitCard`. | 60fps interaction fluidity, `prefers-reduced-motion` compliance, strict `rounded-sm` surface compliance, responsive verification across `375px`–`1440px`, and visual parity check against reference walkthrough. |
| **M5** | **Secondary Public Routes & Telemetry** — Build `/work`, `/work/[slug]` (Markdown case study view for all 5 projects with conditional public links), `/story` (sticky `01 / 04` chapter navigator), `/resume` (`@media print` A4 sheet with verified dates), `/links`, `/now`, `src/lib/portfolio-data.ts` cached layer, and cookie-free `POST /api/track` beacon. | Every route renders strictly verified live DB data; `/resume` exports clean A4 PDF with hidden nav chrome; `PageView` records anonymous hits without setting cookies. |
| **M6** | **Control Plane Dashboard (`/admin`)** — Build frosted Light/Dark admin shell with `rounded-sm` cards/inputs/modals, collapsible sidebar, floating top status/publish bar, Overview `PageView` area chart (`Chart / Table` toggle), R2 Media Library, all active CMS editors, `/admin/changes` Draft-vs-Live diff viewer, `/admin/activity` log, and `POST /api/admin/publish` revalidation. | Saving an edit updates `draftPayload` without altering public pages; clicking **Publish** atomically updates `livePayload`, logs activity, and refreshes public routes via `revalidateTag('portfolio')`. |
| **M7** | **SEO, Accessibility, QA & Firebase App Hosting Launch** — Implement dynamic `generateMetadata`, Open Graph images, JSON-LD `Person` schema, `sitemap.ts`, `robots.ts`, `apphosting.yaml` \+ Cloud Secret Manager wiring, full cross-browser & mobile QA, Lighthouse verification, and Firebase App Hosting production rollout to `https://sahabulislamsifat.web.app`. | Lighthouse ≥ 95 across Performance, Accessibility, Best Practices, and SEO; zero console/hydration errors; zero placeholder strings anywhere; owner GO sign-off. |

## **09 ENVIRONMENTS, DEPLOYMENT & RELEASE STRATEGY**

## **THREE-ENVIRONMENT TOPOLOGY (FIREBASE APP HOSTING)**

| Environment | Hosting & Data Isolation | Purpose & Activation Rules |
| :---- | :---- | :---- |
| **Local Development** | `localhost:3000` inside `sahabulislamsifat` workspace (Windows 11 / Git Bash / `pnpm`), isolated dev Prisma Postgres database, dev R2 prefix/bucket, `.env.local` (git-ignored). | Day-to-day Google Antigravity implementation, schema migrations, auth denial checks, and local `next build` verification. |
| **Staging / Preview Rollout** | Firebase App Hosting preview / non-production backend connected to `development` branch, isolated preview Prisma Postgres branch, non-production Cloud Secret Manager bindings. | Visual parity QA, mobile/tablet browser testing, OAuth callback verification, Open Graph preview checks, and draft/publish smoke tests prior to merge to `main`. |
| **Production** | **Firebase App Hosting** (`main` branch on Cloud Run \+ Cloud CDN) launching on **`https://sahabulislamsifat.web.app`** (custom domain connected later), Production Prisma Postgres database, Production Cloudflare R2 bucket. | Live public digital identity and private owner Control Plane. Enabled only after M7 Definition of Done passes. |

## **CONFIGURATION & SECRET BOUNDARIES (`apphosting.yaml` \+ CLOUD SECRET MANAGER)**

**SERVER-ONLY SECRETS (STORED IN GOOGLE CLOUD SECRET MANAGER — NEVER COMMITTED) →** `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` (and optional `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`), `OWNER_EMAIL` (`sahabulislamsifat@gmail.com`), `TOTP_ENCRYPTION_KEY`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_BASE_URL`.

**NON-SECRET RUNTIME & PUBLIC VARIABLES (`apphosting.yaml`) →** `NEXT_PUBLIC_SITE_URL=https://sahabulislamsifat.web.app` (updated when custom domain attaches), `AUTH_URL=https://sahabulislamsifat.web.app`, `AUTH_TRUST_HOST=true`.

## **RELEASE & ROLLBACK CONTROLS**

**CLOUD RUN / APP HOSTING ROLLBACK →** Every Firebase App Hosting rollout produces an immutable Cloud Run revision; if a post-deploy regression occurs, route 100% traffic immediately back to the previous verified revision via Firebase Console or CLI rollback.

SCHEMA MIGRATION SAFETY → All Prisma migrations follow expand-and-contract forward safety (avoid destructive column drops without backup). Take a Prisma Postgres snapshot prior to applying structural migrations in Production.

**CONTENT ROLLBACK →** Because edits remain isolated in `SiteConfig.draftPayload` until explicit **Publish**, accidental CMS edits can be discarded prior to publish, and every live mutation is traceable via `ActivityLog`.

## **10 QUALITY, PERFORMANCE, SEO & DEFINITION OF DONE**

## **PERFORMANCE, ACCESSIBILITY & SEO TARGETS**

| Quality Dimension | Mandatory Target / Verification Standard |
| :---- | :---- |
| **Core Web Vitals & Lighthouse** | Performance ≥ 95, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95 across `/` and `/work/[slug]` on `https://sahabulislamsifat.web.app`; `LCP < 2.0s`, `CLS < 0.05`, `INP < 200ms`. |
| **Visual Stability, Radius & Assets** | Zero FOUC on theme/accent hydration; strict `rounded-sm` (`0.25rem`) geometry across all rectangular cards/frames/inputs/modals/Control Plane surfaces with `rounded-full` restricted strictly to pill nav, status indicators, and `SI` monogram avatar; R2 images delivered via `next/image` with explicit dimensions, `alt` attributes, and WebP/AVIF formats. |
| **Accessibility (WCAG 2.2 AA)** | High-contrast text/surface ratios verified across both Light and Dark themes and all 6 accents; full keyboard focus navigation across Pill Nav, `⌘K` palette, Terminal, and interactive stack/pillars; `prefers-reduced-motion` respected globally. |
| **SEO & Structured Data** | Dynamic `generateMetadata` driven by `SiteConfig.livePayload` anchored to `https://sahabulislamsifat.web.app`, tailored Open Graph & Twitter preview cards, valid JSON-LD `Person` schema (`name`, `jobTitle`, `url`, `sameAs` verified profiles — strictly excluding phone/address), dynamic `src/app/sitemap.ts` (excluding `/admin*`), and `src/app/robots.ts` (`Disallow: /admin`). |
| **Print A4 Verification (`/resume`)** | `@media print` hides floating pill nav, footer, and interactive buttons; outputs crisp A4 margins with verified experience dates, clean typography, and zero awkward mid-card page splits. |

## **OBJECTIVE DEFINITION OF DONE (PRODUCTION LAUNCH GATE)**

The v1.2 release is marked **DONE** only when every gate below records verified **PASS**:

1. **Static Verification:** `pnpm tsc --noEmit`, `pnpm lint`, and `pnpm build` pass with zero errors and zero warnings blocking production build.  
2. **Factual & Scope Integrity:** Zero placeholder text, zero lorem ipsum, zero fabricated dates (only verified ranges `Aug 2025 – Present`, `Jun 2025 – Present`, `Dec 2015 – Present`), zero dummy metrics, zero excluded modules (no Testimonials, Credentials, `/notes` Blog/RSS, or Cloudflare Workers/D1 telemetry), and zero private PII (phone/address) anywhere in rendered HTML, metadata, or database seed.  
3. **Visual, Radius & Interaction Parity:** Light/Dark themes, all 6 accents, global `rounded-sm` (`0.25rem`) surface geometry, `rounded-full` floating pill nav (`SI` monogram), `⌘K` palette \+ Terminal, Hero 6-layer stack, Bento overview, 5 bespoke project schematics, Path timeline, Pull-Out Supports demo, and Frosted-Glass Control Plane verified across `375px`, `768px`, and `1440px`.  
4. **Security & Isolation Proof:** Unauthorized requests to `/admin/*` and `/api/admin/*` are demonstrably denied server-side; OAuth callback succeeds at `https://sahabulislamsifat.web.app/api/auth/callback/google`; Draft edits do not affect public routes until **Publish** is executed.  
5. **End-to-End Publish & Media Proof:** Uploading an image to Cloudflare R2, attaching it to a project or avatar, saving Draft, inspecting `/admin/changes`, and clicking **Publish** visibly updates live pages on Firebase App Hosting via `revalidateTag('portfolio')`.  
6. **Telemetry & Print Verification:** `POST /api/track` records anonymous page hits with zero browser cookies and renders accurately in the Control Plane Overview `Chart / Table` view; `/resume` prints cleanly to A4 PDF.  
7. **Runtime & Audit Quality:** Zero browser console errors, zero React hydration mismatches, and Lighthouse scores ≥ 95 across all four categories on `https://sahabulislamsifat.web.app`.

---

**DOCUMENT CONTROL & CHANGE LOG**

* **Version 1.0 (30 November 2026):** Initial single-source-of-truth Master Plan created following Phase 3 Blueprint lock. Established 1:1 design/interaction parity with `sohelislamimran.com`, 7 active public routes, 14 active Control Plane workspaces, 11-model lean Prisma schema, and Milestones M1–M7.  
* **Version 1.1 (30 November 2026):** Locked Phase 4 owner-verified content, separated **SoloBids** (`https://solo-bids-client.vercel.app` \| `PlantStore` repo) and **Real-Estate Bidding SaaS Platform** into distinct projects (5 verified launch projects total), renamed *Hyperlast* to **Anticyber** (`https://anticyber.netlify.app`), standardized DeSitudio Agency URL to `https://desitudio.netlify.app`, locked Partner roles and 3-tier capabilities, locked `SI` monogram avatar, and fixed `Chart / Table` table formatting in M6.  
* **Version 1.2 (30 November 2026):** Migrated hosting architecture from Vercel to **Firebase App Hosting** (Next.js App Router on Cloud Run \+ Cloud CDN) paired with Prisma Postgres and Cloudflare R2, updating canonical launch domain to `https://sahabulislamsifat.web.app`, OAuth callback to `https://sahabulislamsifat.web.app/api/auth/callback/google`, and deployment/secrets governance to `apphosting.yaml` \+ Google Cloud Secret Manager; updated verified experience dates across Path, `/resume`, and Prisma schema (**Fly With Safety:** `Aug 2025 – Present`, **DeSitudio Agency:** `Jun 2025 – Present`, **Independent / Freelance Web Development:** `Dec 2015 – Present`); locked global `--radius: 0.25rem` (`rounded-sm`) standard across all cards/panels/inputs/modals/Control Plane surfaces (reserving `rounded-full` exclusively for pill nav, status indicators, and `SI` avatar); added explicit `sahabulislamsifat` root folder \+ `/plan` first directive in Milestone M1; re-confirmed permanent exclusion of Testimonials, Credentials, `/notes` Blog/RSS, and Cloudflare Workers/D1 telemetry.

**DOCUMENT CONTROL →** Version 1.2 \| Updated 30 Nov 2026 \| Current Position: PHASE 4 VERIFIED · READY FOR ANTIGRAVITY MILESTONE M1 (sahabulislamsifat / /plan) \| Strictly Verified Facts Only · Zero Unused Modules · Zero Embedded Credentials.