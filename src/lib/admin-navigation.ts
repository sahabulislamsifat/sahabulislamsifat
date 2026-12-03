import type { LocaleMessages } from "@/lib/i18n/messages";

export type AdminWorkspaceIconKey =
  | "overview"
  | "telemetry"
  | "media"
  | "seo"
  | "identity"
  | "hero"
  | "story"
  | "contact"
  | "resume"
  | "projects"
  | "experience"
  | "capabilities"
  | "certificates"
  | "notes"
  | "videos"
  | "links"
  | "changes"
  | "activity";

export type AdminNavGroupKey = keyof LocaleMessages["admin"]["groups"];
export type AdminNavItemKey = keyof LocaleMessages["admin"]["nav"];

export interface AdminNavItem {
  navKey: AdminNavItemKey;
  label: string;
  href: string;
  iconKey: AdminWorkspaceIconKey;
  description: string;
  section: "Command" | "Identity" | "Content" | "Release";
}

export interface AdminNavGroup {
  groupKey: AdminNavGroupKey;
  group: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    groupKey: "command",
    group: "Command",
    items: [
      {
        navKey: "overview",
        label: "Overview",
        href: "/admin",
        iconKey: "overview",
        description: "Sync posture, inventory KPIs, and quick workspace access",
        section: "Command",
      },
      {
        navKey: "telemetry",
        label: "System & Analytics",
        href: "/admin/telemetry",
        iconKey: "telemetry",
        description: "Traffic spline, referrers, Neon Postgres health & R2 storage",
        section: "Command",
      },
    ],
  },
  {
    groupKey: "identity",
    group: "Site & Identity",
    items: [
      {
        navKey: "hero",
        label: "Hero & Metrics",
        href: "/admin/hero",
        iconKey: "hero",
        description: "Bilingual headline, CTAs, hero metrics, and stack layers",
        section: "Identity",
      },
      {
        navKey: "identity",
        label: "Identity & Positioning",
        href: "/admin/identity",
        iconKey: "identity",
        description: "Terminal handle, ventures, Dhaka map hubs & quote band",
        section: "Identity",
      },
      {
        navKey: "story",
        label: "Biography & Story",
        href: "/admin/story",
        iconKey: "story",
        description: "Structured education/community bio, 4 chapters & /now",
        section: "Identity",
      },
      {
        navKey: "links",
        label: "Links & Social",
        href: "/admin/links",
        iconKey: "links",
        description: "Bilingual direct contact channels & social profiles",
        section: "Identity",
      },
      {
        navKey: "contact",
        label: "Contact & Availability",
        href: "/admin/contact",
        iconKey: "contact",
        description: "Public contact email & bilingual availability note",
        section: "Identity",
      },
      {
        navKey: "resume",
        label: "Résumé & Education",
        href: "/admin/resume",
        iconKey: "resume",
        description: "CV summary, Dhaka Central University record & teaching",
        section: "Identity",
      },
      {
        navKey: "seo",
        label: "SEO & Metadata",
        href: "/admin/seo",
        iconKey: "seo",
        description: "Canonical URL, search metadata, and Open Graph image",
        section: "Identity",
      },
    ],
  },
  {
    groupKey: "content",
    group: "Portfolio & Content",
    items: [
      {
        navKey: "projects",
        label: "Projects (10)",
        href: "/admin/projects",
        iconKey: "projects",
        description: "Bilingual case studies, mobile showcase & R2 covers",
        section: "Content",
      },
      {
        navKey: "experience",
        label: "Experience",
        href: "/admin/experience",
        iconKey: "experience",
        description: "Career roles, highlights, and résumé visibility",
        section: "Content",
      },
      {
        navKey: "capabilities",
        label: "Skills & Tracks",
        href: "/admin/capabilities",
        iconKey: "capabilities",
        description: "Extensible AI/Full-Stack & creative tracks + skills",
        section: "Content",
      },
      {
        navKey: "certificates",
        label: "Certificates",
        href: "/admin/certificates",
        iconKey: "certificates",
        description: "Verified credentials, Google Drive links & R2 previews",
        section: "Content",
      },
      {
        navKey: "notes",
        label: "Field Notes",
        href: "/admin/notes",
        iconKey: "notes",
        description: "Bilingual Markdown engineering notes & write-ups",
        section: "Content",
      },
      {
        navKey: "videos",
        label: "Videos & Demos",
        href: "/admin/videos",
        iconKey: "videos",
        description: "R2 uploads, external demos & public placements",
        section: "Content",
      },
    ],
  },
  {
    groupKey: "release",
    group: "Assets & Release",
    items: [
      {
        navKey: "media",
        label: "Media Library",
        href: "/admin/media",
        iconKey: "media",
        description: "Cloudflare R2 images, portraits & alt descriptions",
        section: "Release",
      },
      {
        navKey: "changes",
        label: "Changes & Publish",
        href: "/admin/changes",
        iconKey: "changes",
        description: "Field-level Draft vs Live diff & ISR revalidation",
        section: "Release",
      },
      {
        navKey: "activity",
        label: "Activity & Security",
        href: "/admin/activity",
        iconKey: "activity",
        description: "Chronological audit logs & TOTP 2FA configuration",
        section: "Release",
      },
    ],
  },
];

export const ADMIN_FLAT_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

export function getActiveAdminNavItem(pathname: string): AdminNavItem | undefined {
  return ADMIN_FLAT_NAV_ITEMS.find((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
}
