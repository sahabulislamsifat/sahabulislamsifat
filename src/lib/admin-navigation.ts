export type AdminWorkspaceIconKey =
  | "overview"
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
  | "links"
  | "changes"
  | "activity";

export interface AdminNavItem {
  label: string;
  href: string;
  description: string;
  iconKey: AdminWorkspaceIconKey;
}

export interface AdminNavGroup {
  group: string;
  items: AdminNavItem[];
}

/** Strictly the 14 active Control Plane workspaces from MASTER_PLAN.md Section 03. */
export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    group: "Overview",
    items: [
      {
        label: "Overview",
        href: "/admin",
        description: "First-party PageView telemetry, KPIs, top routes, and activity",
        iconKey: "overview",
      },
    ],
  },
  {
    group: "Assets",
    items: [
      {
        label: "Media library",
        href: "/admin/media",
        description: "Cloudflare R2 image uploads, alt text, URLs, and cleanup",
        iconKey: "media",
      },
    ],
  },
  {
    group: "Identity",
    items: [
      {
        label: "Site & SEO",
        href: "/admin/seo",
        description: "Canonical URL, search title, description, and OG image",
        iconKey: "seo",
      },
      {
        label: "Identity",
        href: "/admin/identity",
        description: "Owner identity, avatar/monogram, philosophy, and TOTP 2FA",
        iconKey: "identity",
      },
      {
        label: "Home hero",
        href: "/admin/hero",
        description: "Hero headline, CTAs, and 6-layer interactive stack",
        iconKey: "hero",
      },
      {
        label: "Story & Now",
        href: "/admin/story",
        description: "Story chapters (01 / 04) and living /now focus entries",
        iconKey: "story",
      },
      {
        label: "Contact",
        href: "/admin/contact",
        description: "Public contact email and availability message",
        iconKey: "contact",
      },
      {
        label: "Résumé",
        href: "/admin/resume",
        description: "Résumé summary and role print visibility toggles",
        iconKey: "resume",
      },
    ],
  },
  {
    group: "Work",
    items: [
      {
        label: "Projects",
        href: "/admin/projects",
        description: "Portfolio case studies, schematics, cover media, and links",
        iconKey: "projects",
      },
      {
        label: "Experience",
        href: "/admin/experience",
        description: "Verified roles, dates, highlights, and layers owned",
        iconKey: "experience",
      },
      {
        label: "Capabilities",
        href: "/admin/capabilities",
        description: "Honest 3-tier technical stack and exploration tracks",
        iconKey: "capabilities",
      },
    ],
  },
  {
    group: "Links",
    items: [
      {
        label: "Profile links",
        href: "/admin/links",
        description: "Outbound social, GitHub, and agency bio directory",
        iconKey: "links",
      },
    ],
  },
  {
    group: "Release",
    items: [
      {
        label: "Changes",
        href: "/admin/changes",
        description: "Draft vs. Live diff inspector and publish gate",
        iconKey: "changes",
      },
      {
        label: "Activity",
        href: "/admin/activity",
        description: "Chronological Control Plane mutation and release log",
        iconKey: "activity",
      },
    ],
  },
];

export const ADMIN_FLAT_NAV_ITEMS: readonly AdminNavItem[] =
  ADMIN_NAV_GROUPS.flatMap((group) => group.items);
