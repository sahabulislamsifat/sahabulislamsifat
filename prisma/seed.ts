import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  type Prisma,
  type ProjectCategory,
  type SkillTier,
} from "../src/generated/prisma/client";
import {
  capabilitySchema,
  experienceSchema,
  nowEntrySchema,
  profileLinkSchema,
  projectSchema,
  siteConfigDraftSchema,
  storyChapterSchema,
  type SiteConfigPayload,
} from "../src/lib/validations";

for (const filename of [".env.local", ".env"]) {
  const filePath = resolve(process.cwd(), filename);
  if (existsSync(filePath)) {
    loadEnv({ path: filePath });
  }
}

const OWNER_EMAIL = (
  process.env.OWNER_EMAIL?.trim() || "sahabulislamsifat@gmail.com"
).toLowerCase();

const SITE_CONFIG_PAYLOAD: SiteConfigPayload = siteConfigDraftSchema.parse({
  identity: {
    fullName: "Sahabul Islam Sifat",
    handle: "@sahabulislamsifat",
    monogram: "SI",
    title: "Design-Minded Full-Stack Web Developer",
    location: "Dhaka, Bangladesh",
    timezone: "GMT+6",
    avatarUrl: null,
    philosophy:
      "A positive spirit, learning from life, creating with purpose, and growing through every experience.",
    statusLabel: "Building thoughtful web systems",
  },
  seo: {
    siteUrl: "https://sahabulislamsifat.web.app",
    title: "Sahabul Islam Sifat — Design-Minded Full-Stack Web Developer",
    description:
      "Personal portfolio and engineering case studies of Sahabul Islam Sifat across TypeScript, React, Next.js, Node.js, Express, Prisma, PostgreSQL, and interactive 3D web craft.",
    ogImageUrl: null,
  },
  hero: {
    headline:
      "Building thoughtful web systems [from interface to infrastructure.]",
    subheadline:
      "Design-minded full-stack web developer working across TypeScript, React, Next.js, Express, Prisma, PostgreSQL, and interactive 3D web experiences.",
    primaryCtaLabel: "Explore Work",
    secondaryCtaLabel: "Read Story",
  },
  stackLayers: [
    {
      index: "01",
      title: "Interface",
      role: "Accessible component systems, semantic tokens, and zero-CLS layouts.",
      stack: ["TypeScript", "React", "Next.js", "Tailwind CSS", "shadcn/ui"],
      trace: [
        "app-router · strict-ts · rounded-sm tokens",
        "zero-fouc theme script · wcag contrast",
        "layout -> interactive client islands",
      ],
    },
    {
      index: "02",
      title: "Motion & 3D",
      role: "GPU-composited physics, scroll choreography, and 60fps WebGL scenes.",
      stack: ["Framer Motion", "GSAP", "Three.js", "React Three Fiber", "Drei"],
      trace: [
        "spring(320, 30, 0.8) · reduced-motion aware",
        "draco + webp glb geometry optimization",
        "transform & opacity composited frames",
      ],
    },
    {
      index: "03",
      title: "API",
      role: "Zod-validated Route Handlers, Express services, and payment callbacks.",
      stack: ["Node.js", "Express.js", "REST APIs", "Zod", "SSLCommerz / Stripe"],
      trace: [
        "schema.parse -> typed service boundary",
        "payment verification webhook guard",
        "structured error responses + status codes",
      ],
    },
    {
      index: "04",
      title: "Access",
      role: "Owner-allowlisted OAuth, four-tier RBAC, and optional TOTP 2FA.",
      stack: ["Auth.js", "Google OAuth", "RBAC", "TOTP 2FA", "AES-256-GCM"],
      trace: [
        "proxy gate -> server requireOwnerSession()",
        "email allow-list + verified email check",
        "encrypted totp secret + signed session",
      ],
    },
    {
      index: "05",
      title: "Data",
      role: "Relational PostgreSQL schemas, atomic draft/live snapshots, and audit logs.",
      stack: ["Prisma", "PostgreSQL", "MongoDB", "Atomic Draft/Live", "Zod"],
      trace: [
        "draftPayload -> atomic publish transaction",
        "livePayload isolated for public reads",
        "prisma migrations + activity trail",
      ],
    },
    {
      index: "06",
      title: "Release",
      role: "Cloud Run SSR, Cloud CDN edge invalidation, and direct R2 media.",
      stack: [
        "Firebase App Hosting",
        "Cloud Run",
        "Cloud CDN",
        "Cloudflare R2",
        "revalidateTag",
      ],
      trace: [
        "presigned put -> direct r2 upload (<= 5mb)",
        "unstable_cache(['portfolio'])",
        "revalidateTag('portfolio', 'max') on publish",
      ],
    },
  ],
  contact: {
    email: "sahabulislamsifat@gmail.com",
    availabilityNote:
      "Available for full-stack web engineering roles and select product collaborations.",
  },
  resumeMeta: {
    headline: "Design-Minded Full-Stack Web Developer",
    summary:
      "Full-stack web developer building production TypeScript, React, Next.js, Node.js/Express, Prisma, and PostgreSQL systems with intentional UI craft, role-based access control, and interactive 3D web experiences.",
  },
});

const SEED_PROJECTS: Array<{
  slug: string;
  title: string;
  tagline: string;
  overview: string;
  role: string;
  category: ProjectCategory;
  statusLabel: string;
  previewVariant: "booking" | "sneaker3d" | "agency" | "marketplace" | "bidding";
  liveUrl: string | null;
  repoUrl: string | null;
  techStack: string[];
  layersTouched: string[];
  caseStudyMd: string;
  featured: boolean;
  isPublished: boolean;
  sortOrder: number;
}> = [
  {
    slug: "fly-with-safety",
    title: "Fly With Safety",
    tagline:
      "Full-stack travel platform architecture with four-tier RBAC, Google OAuth, TOTP MFA, and SSLCommerz verification.",
    overview:
      "Engineered platform architecture across Next.js, React, TypeScript, Express, Prisma, and PostgreSQL with four-tier role governance, multi-factor security, payment verification workflows, and Zero-CLS UI.",
    role: "Partner & Technical Development Lead",
    category: "FULL_STACK",
    statusLabel: "Engineered Platform",
    previewVariant: "booking",
    liveUrl: "https://flywithsafety.com",
    repoUrl: null,
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Express.js",
      "Prisma",
      "PostgreSQL",
      "Google OAuth",
      "TOTP MFA",
      "SSLCommerz",
    ],
    layersTouched: ["Interface", "API", "Access", "Data", "Release"],
    caseStudyMd: [
      "## Overview",
      "Fly With Safety is a full-stack online travel platform architecture built across Next.js, React, TypeScript, Express, Prisma, and PostgreSQL.",
      "",
      "## Role & Architecture Scope",
      "- **Role:** Partner & Technical Development Lead (Aug 2025 – Present).",
      "- Designed four-tier RBAC across customer, staff, and administrative workflows.",
      "- Implemented Google OAuth sign-in, TOTP multi-factor authentication, and server-verified SSLCommerz payment state transitions.",
      "- Focused on Zero-CLS layout stability and deterministic server validation across booking and inquiry flows.",
      "",
      "## Technical Highlights",
      "- Unified TypeScript contracts connecting Next.js App Router UI with Express/Prisma/PostgreSQL backend services.",
      "- Payment verification routes strictly validate gateway payloads server-side before updating booking status.",
    ].join("\n"),
    featured: true,
    isPublished: true,
    sortOrder: 1,
  },
  {
    slug: "anticyber",
    title: "Anticyber",
    tagline:
      "60fps interactive 3D sneaker showcase featuring four colorway editions, scroll choreography, and 360° orbit inspection.",
    overview:
      "Interactive 3D showcase (formerly Hyperlast) presenting EX-01 Solar Stride, EX-02 Amethyst Exosole, EX-03 Luminous Velocity, and EX-04 Emerald Exosole on a pure-black stage with Draco/WebP .glb optimization.",
    role: "Creator & Interactive Frontend Engineer",
    category: "INTERACTIVE_3D",
    statusLabel: "Live",
    previewVariant: "sneaker3d",
    liveUrl: "https://anticyber.netlify.app",
    repoUrl: "https://github.com/sahabulislamsifat/anticyber",
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Three.js",
      "React Three Fiber",
      "Drei",
      "GSAP ScrollTrigger",
      "Draco / WebP GLB",
    ],
    layersTouched: ["Interface", "Motion & 3D", "Release"],
    caseStudyMd: [
      "## Overview",
      "Anticyber (formerly Hyperlast) is an interactive 3D sneaker showcase built to sustain 60fps orbit inspection and scroll-driven camera transitions on a pure-black stage.",
      "",
      "## Featured Editions",
      "- `EX-01 Solar Stride`",
      "- `EX-02 Amethyst Exosole`",
      "- `EX-03 Luminous Velocity`",
      "- `EX-04 Emerald Exosole`",
      "",
      "## Technical Highlights",
      "- Compressed `.glb` geometry with Draco and WebP textures to minimize initial bundle payload.",
      "- Synchronized React Three Fiber camera stages with GSAP ScrollTrigger across five scroll chapters while preserving responsive 360° orbit controls.",
    ].join("\n"),
    featured: true,
    isPublished: true,
    sortOrder: 2,
  },
  {
    slug: "desitudio",
    title: "DeSitudio Agency",
    tagline:
      "Creative digital agency web platform and Express/TypeScript/Prisma/PostgreSQL inquiry backend.",
    overview:
      "Editorial agency web presence and backend inquiry workflow built for DeSitudio Agency in collaboration with graphic design and video editing partners.",
    role: "Partner & Web Design & Development Lead",
    category: "AGENCY",
    statusLabel: "Live",
    previewVariant: "agency",
    liveUrl: "https://desitudio.netlify.app",
    repoUrl: "https://github.com/sahabulislamsifat/de-studio",
    techStack: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "Prisma",
      "PostgreSQL",
    ],
    layersTouched: ["Interface", "Motion & 3D", "API", "Data", "Release"],
    caseStudyMd: [
      "## Overview",
      "DeSitudio Agency is a creative digital studio platform pairing multidisciplinary visual production with structured web engineering.",
      "",
      "## Contribution Scope",
      "- **Role:** Partner & Web Design & Development Lead (Jun 2025 – Present).",
      "- Designed and built the frontend web platform with responsive layout discipline and expressive motion.",
      "- Architected the Express, TypeScript, Prisma, and PostgreSQL inquiry backend supporting structured client project briefs.",
    ].join("\n"),
    featured: true,
    isPublished: true,
    sortOrder: 3,
  },
  {
    slug: "solobids",
    title: "SoloBids",
    tagline:
      "Full-stack web application delivering authenticated listings, interactive bidding workflows, and role-aware dashboards.",
    overview:
      "Full-stack marketplace application built under the PlantStore repository with authenticated user sessions, listing management, interactive bid placement, and role-aware dashboard views.",
    role: "Full-Stack Developer",
    category: "FULL_STACK",
    statusLabel: "Shipped",
    previewVariant: "marketplace",
    liveUrl: "https://solo-bids-client.vercel.app",
    repoUrl: "https://github.com/sahabulislamsifat/PlantStore",
    techStack: [
      "React",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "REST APIs",
    ],
    layersTouched: ["Interface", "API", "Access", "Data"],
    caseStudyMd: [
      "## Overview",
      "SoloBids (developed under the `PlantStore` repository) is a full-stack bidding marketplace featuring authenticated listing management and interactive user dashboards.",
      "",
      "## Technical Highlights",
      "- Implemented authenticated listing creation, bid history tracking, and role-aware account views.",
      "- Built clean REST endpoints separating listing discovery, bid validation, and seller controls.",
    ].join("\n"),
    featured: true,
    isPublished: true,
    sortOrder: 4,
  },
  {
    slug: "real-estate-bidding-saas",
    title: "Real-Estate Bidding SaaS Platform",
    tagline:
      "Multi-tenant SaaS enabling merchants to launch custom-domain property storefronts and live auction workflows.",
    overview:
      "Subscription-based multi-tenant SaaS architecture where merchants create property listings, connect custom domains, and run live property auctions directly on their branded websites under Super Admin, Admin, and Merchant roles.",
    role: "Full-Stack Systems Architect",
    category: "FULL_STACK",
    statusLabel: "Architecture Case Study",
    previewVariant: "bidding",
    liveUrl: null,
    repoUrl: null,
    techStack: [
      "Next.js",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Prisma",
      "Multi-Tenant RBAC",
      "Custom Domains",
    ],
    layersTouched: ["Interface", "API", "Access", "Data"],
    caseStudyMd: [
      "## Overview",
      "A subscription-based multi-tenant Real-Estate Bidding SaaS platform designed for property merchants who need branded auction websites without building custom infrastructure.",
      "",
      "## Multi-Tenant Architecture",
      "- **Role Hierarchy:** Strictly partitioned capabilities across **Super Admin**, **Admin**, and **Merchant** tiers.",
      "- **Custom Domain Routing:** Hostname resolution isolates each merchant's public listings and live bid streams cleanly.",
      "- **Bidding Integrity:** Server-enforced bid validation, tenant ownership checks, and subscription gating prevent cross-tenant leakage.",
    ].join("\n"),
    featured: true,
    isPublished: true,
    sortOrder: 5,
  },
];

const SEED_EXPERIENCES: Array<{
  id: string;
  organization: string;
  role: string;
  location: string | null;
  periodLabel: string;
  summary: string;
  highlights: string[];
  techStack: string[];
  layersTouched: string[];
  isCurrent: boolean;
  showOnResume: boolean;
  sortOrder: number;
}> = [
  {
    id: "exp-fly-with-safety",
    organization: "Fly With Safety",
    role: "Partner & Technical Development Lead",
    location: "Dhaka, Bangladesh",
    periodLabel: "Aug 2025 – Present",
    summary:
      "Leading full-stack travel platform architecture across Next.js, React, TypeScript, Express, Prisma, and PostgreSQL with four-tier RBAC, Google OAuth, TOTP MFA, SSLCommerz payment verification workflows, and Zero-CLS UI.",
    highlights: [
      "Designed four-tier role-based access control and TOTP multi-factor security workflows.",
      "Engineered server-side SSLCommerz payment verification and Zero-CLS Next.js interfaces.",
      "Standardized shared TypeScript and Prisma data contracts across web and API layers.",
    ],
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Express.js",
      "Prisma",
      "PostgreSQL",
      "Google OAuth",
      "TOTP MFA",
      "SSLCommerz",
    ],
    layersTouched: ["Interface", "API", "Access", "Data", "Release"],
    isCurrent: true,
    showOnResume: true,
    sortOrder: 1,
  },
  {
    id: "exp-desitudio",
    organization: "DeSitudio Agency",
    role: "Partner & Web Design & Development Lead",
    location: "Dhaka, Bangladesh",
    periodLabel: "Jun 2025 – Present",
    summary:
      "Leading web design, frontend engineering, and the Express/TypeScript/Prisma/PostgreSQL inquiry backend for the creative digital agency while collaborating with graphic design and video editing partners.",
    highlights: [
      "Designed and engineered the agency web platform deployed at desitudio.netlify.app.",
      "Built the Express, TypeScript, Prisma, and PostgreSQL inquiry backend for client briefs.",
      "Partnered across visual design and motion disciplines to ship cohesive client-facing craft.",
    ],
    techStack: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "Prisma",
      "PostgreSQL",
    ],
    layersTouched: ["Interface", "Motion & 3D", "API", "Data", "Release"],
    isCurrent: true,
    showOnResume: true,
    sortOrder: 2,
  },
  {
    id: "exp-independent",
    organization: "Independent / Freelance Web Development",
    role: "Independent Full-Stack & Web Developer",
    location: "Dhaka, Bangladesh",
    periodLabel: "Dec 2015 – Present",
    summary:
      "Delivering end-to-end web design, full-stack web applications, multi-tenant SaaS architectures, and interactive 3D web builds from initial product architecture through deployment.",
    highlights: [
      "Built full-stack applications across React, Next.js, Node.js, Express, Prisma, and PostgreSQL.",
      "Engineered interactive 3D product showcases using Three.js, React Three Fiber, and GSAP.",
      "Designed multi-tenant SaaS patterns supporting custom domains, RBAC, and payment workflows.",
    ],
    techStack: [
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "PostgreSQL",
      "MongoDB",
      "Three.js",
    ],
    layersTouched: [
      "Interface",
      "Motion & 3D",
      "API",
      "Access",
      "Data",
      "Release",
    ],
    isCurrent: true,
    showOnResume: true,
    sortOrder: 3,
  },
];

const SEED_CAPABILITIES: Array<{
  id: string;
  name: string;
  tier: SkillTier;
  category: string;
  sortOrder: number;
}> = [
  // Core Stack (Daily Use)
  { id: "cap-javascript", name: "JavaScript", tier: "CORE_STACK", category: "Frontend", sortOrder: 1 },
  { id: "cap-typescript", name: "TypeScript", tier: "CORE_STACK", category: "Frontend", sortOrder: 2 },
  { id: "cap-react", name: "React", tier: "CORE_STACK", category: "Frontend", sortOrder: 3 },
  { id: "cap-nextjs", name: "Next.js", tier: "CORE_STACK", category: "Frontend", sortOrder: 4 },
  { id: "cap-tailwind", name: "Tailwind CSS", tier: "CORE_STACK", category: "Frontend", sortOrder: 5 },
  { id: "cap-shadcn", name: "shadcn/ui", tier: "CORE_STACK", category: "Frontend", sortOrder: 6 },
  { id: "cap-nodejs", name: "Node.js", tier: "CORE_STACK", category: "Backend & Data", sortOrder: 7 },
  { id: "cap-express", name: "Express.js", tier: "CORE_STACK", category: "Backend & Data", sortOrder: 8 },
  { id: "cap-prisma", name: "Prisma", tier: "CORE_STACK", category: "Backend & Data", sortOrder: 9 },
  { id: "cap-postgresql", name: "PostgreSQL", tier: "CORE_STACK", category: "Backend & Data", sortOrder: 10 },
  { id: "cap-rest", name: "REST APIs", tier: "CORE_STACK", category: "Backend & Data", sortOrder: 11 },
  { id: "cap-git", name: "Git", tier: "CORE_STACK", category: "Tools & Exploration", sortOrder: 12 },
  { id: "cap-github", name: "GitHub", tier: "CORE_STACK", category: "Tools & Exploration", sortOrder: 13 },

  // Project Experience
  { id: "cap-mongodb", name: "MongoDB", tier: "PROJECT_EXPERIENCE", category: "Backend & Data", sortOrder: 14 },
  { id: "cap-framer-motion", name: "Framer Motion", tier: "PROJECT_EXPERIENCE", category: "Motion & 3D", sortOrder: 15 },
  { id: "cap-gsap", name: "GSAP", tier: "PROJECT_EXPERIENCE", category: "Motion & 3D", sortOrder: 16 },
  { id: "cap-threejs", name: "Three.js", tier: "PROJECT_EXPERIENCE", category: "Motion & 3D", sortOrder: 17 },
  { id: "cap-cms", name: "Headless & Custom CMS", tier: "PROJECT_EXPERIENCE", category: "Backend & Data", sortOrder: 18 },
  { id: "cap-firebase", name: "Firebase", tier: "PROJECT_EXPERIENCE", category: "Tools & Exploration", sortOrder: 19 },
  { id: "cap-oauth", name: "OAuth 2.0 / NextAuth", tier: "PROJECT_EXPERIENCE", category: "Backend & Data", sortOrder: 20 },
  { id: "cap-zod", name: "Zod", tier: "PROJECT_EXPERIENCE", category: "Backend & Data", sortOrder: 21 },
  {
    id: "cap-payments",
    name: "Payment Gateway Integration (SSLCommerz / Stripe)",
    tier: "PROJECT_EXPERIENCE",
    category: "Backend & Data",
    sortOrder: 22,
  },

  // Currently Exploring
  {
    id: "cap-3d-shaders",
    name: "3D Optimization & Shaders (GLTF / Draco / WebP)",
    tier: "CURRENTLY_EXPLORING",
    category: "Motion & 3D",
    sortOrder: 23,
  },
  {
    id: "cap-ai-workflows",
    name: "AI Agent Workflows & Tooling",
    tier: "CURRENTLY_EXPLORING",
    category: "Tools & Exploration",
    sortOrder: 24,
  },
  {
    id: "cap-entrepreneurship",
    name: "Entrepreneurship & Product Building",
    tier: "CURRENTLY_EXPLORING",
    category: "Tools & Exploration",
    sortOrder: 25,
  },
  {
    id: "cap-learning",
    name: "Continuous Cross-Disciplinary Learning",
    tier: "CURRENTLY_EXPLORING",
    category: "Tools & Exploration",
    sortOrder: 26,
  },
];

const SEED_STORY_CHAPTERS = [
  {
    chapterNumber: 1,
    eyebrow: "01 / WHO I AM",
    title: "Starting early, staying curious",
    bodyMd:
      "I began building for the web in December 2015, driven by curiosity about how visual structure and underlying code meet. Based in Dhaka, Bangladesh, I work across frontend craft and full-stack backend architecture so ideas ship as complete, dependable products.",
    takeawayLabel: "What stayed with me",
    takeawayQuote:
      "Good software starts with clear thinking before a single component is styled.",
  },
  {
    chapterNumber: 2,
    eyebrow: "02 / THE CRAFT",
    title: "From interface precision to database invariants",
    bodyMd:
      "Across TypeScript, React, Next.js, Node.js, Express, Prisma, and PostgreSQL—as well as interactive 3D builds with Three.js and GSAP—I care about how every layer holds up together: crisp typography, predictable state boundaries, and strict server validation.",
    takeawayLabel: "What stayed with me",
    takeawayQuote:
      "Design restraint and engineering rigor reinforce each other when owned end to end.",
  },
  {
    chapterNumber: 3,
    eyebrow: "03 / ENTREPRENEURSHIP",
    title: "Building platforms alongside partners",
    bodyMd:
      "Serving as Partner & Technical Development Lead at Fly With Safety and Partner & Web Design & Development Lead at DeSitudio Agency taught me how architectural decisions directly serve real users, collaborators, and business workflows.",
    takeawayLabel: "What stayed with me",
    takeawayQuote:
      "Real products succeed when technical reliability meets clarity for the people using them.",
  },
  {
    chapterNumber: 4,
    eyebrow: "04 / HOW I GROW",
    title: "Learning continuously, creating with purpose",
    bodyMd:
      "My guiding philosophy is straightforward: a positive spirit, learning from life, creating with purpose, and growing through every experience. Every build is an opportunity to refine craft, stay honest about what I am still exploring, and ship work worth standing behind.",
    takeawayLabel: "What stayed with me",
    takeawayQuote:
      "A positive spirit, learning from life, creating with purpose, and growing through every experience.",
  },
];

const SEED_NOW_ENTRIES = [
  {
    id: "now-building-platform",
    bucket: "Building",
    title: "Fly With Safety & Personal Portfolio Control Plane",
    detail:
      "Advancing travel platform architecture across Next.js, Express, Prisma, and PostgreSQL alongside this CMS-backed personal portfolio.",
    sortOrder: 1,
  },
  {
    id: "now-exploring-3d-ai",
    bucket: "Exploring",
    title: "3D Optimization, Shaders & AI Agent Workflows",
    detail:
      "Refining GLTF/Draco/WebP pipelines for real-time 3D web craft while integrating structured AI agent workflows into engineering practice.",
    sortOrder: 2,
  },
  {
    id: "now-growing-craft",
    bucket: "Growing",
    title: "Entrepreneurship & Cross-Disciplinary Product Building",
    detail:
      "Partnering across design, video, and full-stack product execution at DeSitudio Agency while continuously learning across disciplines.",
    sortOrder: 3,
  },
];

const SEED_PROFILE_LINKS = [
  {
    id: "link-email",
    label: "Email",
    handle: "sahabulislamsifat@gmail.com",
    description: "Direct engineering inquiries and product collaborations.",
    url: "mailto:sahabulislamsifat@gmail.com",
    category: "Work" as const,
    iconKey: "mail" as const,
    featured: true,
    sortOrder: 1,
  },
  {
    id: "link-github",
    label: "GitHub",
    handle: "@sahabulislamsifat",
    description: "Source repositories, full-stack systems, and 3D web builds.",
    url: "https://github.com/sahabulislamsifat",
    category: "Work" as const,
    iconKey: "github" as const,
    featured: true,
    sortOrder: 2,
  },
  {
    id: "link-linkedin",
    label: "LinkedIn",
    handle: "in/sahabulislamsifat",
    description: "Professional experience, roles, and engineering background.",
    url: "https://linkedin.com/in/sahabulislamsifat",
    category: "Work" as const,
    iconKey: "linkedin" as const,
    featured: false,
    sortOrder: 3,
  },
  {
    id: "link-desitudio",
    label: "DeSitudio Agency",
    handle: "desitudio.netlify.app",
    description: "Creative digital agency where I lead web design and engineering.",
    url: "https://desitudio.netlify.app",
    category: "Work" as const,
    iconKey: "globe" as const,
    featured: false,
    sortOrder: 4,
  },
  {
    id: "link-flywithsafety",
    label: "Fly With Safety",
    handle: "flywithsafety.com",
    description: "Full-stack travel platform architecture where I serve as Technical Lead.",
    url: "https://flywithsafety.com",
    category: "Work" as const,
    iconKey: "globe" as const,
    featured: false,
    sortOrder: 5,
  },
  {
    id: "link-anticyber",
    label: "Anticyber",
    handle: "anticyber.netlify.app",
    description: "Interactive 3D sneaker showcase built with React Three Fiber and GSAP.",
    url: "https://anticyber.netlify.app",
    category: "Work" as const,
    iconKey: "globe" as const,
    featured: false,
    sortOrder: 6,
  },
  {
    id: "link-facebook",
    label: "Facebook",
    handle: "@sahabulislamsifat",
    description: "Community updates and social profile.",
    url: "https://facebook.com/sahabulislamsifat",
    category: "Social" as const,
    iconKey: "facebook" as const,
    featured: false,
    sortOrder: 7,
  },
];

async function main() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is required to run prisma/seed.ts. Configure .env.local or .env first."
    );
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.ownerAuth.upsert({
      where: { email: OWNER_EMAIL },
      create: {
        email: OWNER_EMAIL,
        totpEnabled: false,
        totpSecret: null,
      },
      update: {},
    });

    const jsonPayload = SITE_CONFIG_PAYLOAD as unknown as Prisma.InputJsonValue;
    await prisma.siteConfig.upsert({
      where: { id: "primary" },
      create: {
        id: "primary",
        draftRevision: 1,
        liveRevision: 1,
        hasUnpublished: false,
        draftPayload: jsonPayload,
        livePayload: jsonPayload,
      },
      update: {},
    });

    for (const rawProject of SEED_PROJECTS) {
      const project = projectSchema.parse(rawProject);
      await prisma.project.upsert({
        where: { slug: project.slug },
        create: project,
        update: {
          title: project.title,
          tagline: project.tagline,
          overview: project.overview,
          role: project.role,
          category: project.category,
          statusLabel: project.statusLabel,
          previewVariant: project.previewVariant,
          liveUrl: project.liveUrl ?? null,
          repoUrl: project.repoUrl ?? null,
          techStack: project.techStack,
          layersTouched: project.layersTouched,
          caseStudyMd: project.caseStudyMd,
          featured: project.featured,
          isPublished: project.isPublished,
          sortOrder: project.sortOrder,
        },
      });
    }

    for (const rawExp of SEED_EXPERIENCES) {
      const { id, ...fields } = rawExp;
      const exp = experienceSchema.parse(fields);
      await prisma.experience.upsert({
        where: { id },
        create: { id, ...exp },
        update: exp,
      });
    }

    for (const rawCap of SEED_CAPABILITIES) {
      const { id, ...fields } = rawCap;
      const cap = capabilitySchema.parse(fields);
      await prisma.capability.upsert({
        where: { id },
        create: { id, ...cap },
        update: cap,
      });
    }

    for (const rawChapter of SEED_STORY_CHAPTERS) {
      const chapter = storyChapterSchema.parse(rawChapter);
      await prisma.storyChapter.upsert({
        where: { chapterNumber: chapter.chapterNumber },
        create: chapter,
        update: {
          eyebrow: chapter.eyebrow,
          title: chapter.title,
          bodyMd: chapter.bodyMd,
          takeawayLabel: chapter.takeawayLabel,
          takeawayQuote: chapter.takeawayQuote,
        },
      });
    }

    for (const rawNow of SEED_NOW_ENTRIES) {
      const { id, ...fields } = rawNow;
      const entry = nowEntrySchema.parse(fields);
      await prisma.nowEntry.upsert({
        where: { id },
        create: { id, ...entry },
        update: entry,
      });
    }

    for (const rawLink of SEED_PROFILE_LINKS) {
      const { id, ...fields } = rawLink;
      const link = profileLinkSchema.parse(fields);
      await prisma.profileLink.upsert({
        where: { id },
        create: { id, ...link },
        update: link,
      });
    }

    console.log(
      "Seeded verified Phase 4 baseline (OwnerAuth, SiteConfig, 5 Projects, 3 Experiences, Capabilities, 4 StoryChapters, 3 NowEntries, 7 ProfileLinks)."
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});
