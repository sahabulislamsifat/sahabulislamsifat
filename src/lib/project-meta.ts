export type ProjectCategory = "FULL_STACK" | "INTERACTIVE_3D" | "AGENCY";

export type PreviewVariant =
  | "booking"
  | "sneaker3d"
  | "agency"
  | "marketplace"
  | "bidding";

export type SkillTierKey =
  | "CORE_STACK"
  | "PROJECT_EXPERIENCE"
  | "CURRENTLY_EXPLORING";

export const PROJECT_CATEGORY_LABEL: Record<ProjectCategory, string> = {
  FULL_STACK: "Full-Stack",
  INTERACTIVE_3D: "Interactive 3D",
  AGENCY: "Agency",
};

export const ARCHITECTURE_LAYERS = [
  "Interface",
  "Motion & 3D",
  "API",
  "Access",
  "Data",
  "Release",
] as const;

export const SKILL_TIER_ORDER: readonly SkillTierKey[] = [
  "CORE_STACK",
  "PROJECT_EXPERIENCE",
  "CURRENTLY_EXPLORING",
];

export function getProjectStatusLabel(isLive: boolean, isBn: boolean): string {
  if (isLive) return isBn ? "● লাইভ" : "● Live";
  return isBn ? "● প্রাইভেট আর্কিটেকচার" : "● Private Architecture";
}

export const SKILL_TIER_META: Record<
  SkillTierKey,
  { index: string; title: string; subtitle: string }
> = {
  CORE_STACK: {
    index: "01",
    title: "Core Stack",
    subtitle: "Daily production tools shipped across interfaces, APIs, and schemas.",
  },
  PROJECT_EXPERIENCE: {
    index: "02",
    title: "Project Experience",
    subtitle: "Applied cleanly across shipped client platforms and interactive showcases.",
  },
  CURRENTLY_EXPLORING: {
    index: "03",
    title: "Currently Exploring",
    subtitle: "Active learning tracks shaping upcoming systems and craft.",
  },
};

export function normalizePreviewVariant(variant: string): PreviewVariant {
  if (
    variant === "booking" ||
    variant === "sneaker3d" ||
    variant === "agency" ||
    variant === "marketplace" ||
    variant === "bidding"
  ) {
    return variant;
  }
  return "booking";
}
