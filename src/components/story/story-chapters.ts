import type { PublicStoryChapter } from "@/lib/public-pages-data";

export const STORY_LAYERS = [
  { id: "interface", label: "Interface", labelBn: "ইন্টারফেস" },
  { id: "motion", label: "Motion & 3D", labelBn: "মোশন ও 3D" },
  { id: "api", label: "API", labelBn: "এপিআই" },
  { id: "access", label: "Access", labelBn: "অ্যাক্সেস" },
  { id: "data", label: "Data", labelBn: "ডেটা" },
  { id: "release", label: "Release", labelBn: "রিলিজ" },
] as const;

export type StoryLayerId = (typeof STORY_LAYERS)[number]["id"];

export interface StoryChapterItem extends PublicStoryChapter {
  domId: string;
  titleId: string;
  numeral: string;
  layers: StoryLayerId[];
  reached: StoryLayerId[];
}

const LAYER_SIGNALS: Record<StoryLayerId, RegExp> = {
  interface:
    /\b(ui|ux|interface|interfaces|frontend|react|next\.js|typescript|css|layout|responsive|design|craft|zero-cls)\b/iu,
  motion: /\b(3d|three\.js|webgl|motion|framer|gsap|animation|interactive|geometry|r3f)\b/iu,
  api: /\b(api|apis|express|node\.js|backend|webhooks?|sslcommerz|payment|checkout|full-stack|platform)\b/iu,
  access: /\b(auth|oauth|rbac|role-based|totp|mfa|security|permissions|tenant|isolation)\b/iu,
  data: /\b(postgresql|postgres|prisma|mongodb|database|schema|sql|records|snapshot)\b/iu,
  release: /\b(ship|shipped|vercel|deployment|production|release|client|agency|real-world)\b/iu,
};

export function extractChapterLayers(chapter: PublicStoryChapter): StoryLayerId[] {
  const combined = `${chapter.eyebrow}\n${chapter.title}\n${chapter.bodyMd}\n${chapter.takeawayQuote}`;
  return STORY_LAYERS.filter((layer) => LAYER_SIGNALS[layer.id].test(combined)).map(
    (layer) => layer.id
  );
}

export function buildStoryChapterItems(
  chapters: readonly PublicStoryChapter[]
): StoryChapterItem[] {
  const reached = new Set<StoryLayerId>();

  return chapters.map((chapter, index) => {
    const layers = extractChapterLayers(chapter);
    for (const id of layers) {
      reached.add(id);
    }
    const domId = `chapter-${chapter.chapterNumber || index + 1}`;
    return {
      ...chapter,
      domId,
      titleId: `${domId}-title`,
      numeral: String(chapter.chapterNumber || index + 1).padStart(2, "0"),
      layers,
      reached: STORY_LAYERS.filter((layer) => reached.has(layer.id)).map(
        (layer) => layer.id
      ),
    };
  });
}

export function getLayerEntries(chapters: readonly StoryChapterItem[]) {
  return STORY_LAYERS.map((layer) => ({
    ...layer,
    chapter: chapters.find((chapter) => chapter.layers.includes(layer.id)),
  }));
}

export function layerLabels(
  ids: readonly StoryLayerId[],
  locale: "en" | "bn" = "en"
): string[] {
  return STORY_LAYERS.filter((layer) => ids.includes(layer.id)).map((layer) =>
    locale === "bn" ? layer.labelBn : layer.label
  );
}

export function getStoryLayerLabel(
  id: StoryLayerId,
  locale: "en" | "bn" = "en"
): string {
  const found = STORY_LAYERS.find((layer) => layer.id === id);
  if (!found) return id;
  return locale === "bn" ? found.labelBn : found.label;
}

export function splitStoryTitle(title: string): { lead: string; rest: string } {
  const match = title.trim().match(/^(.+?[.!?])\s+(.+)$/u);
  if (!match) return { lead: title.trim(), rest: "" };
  return { lead: match[1] ?? title.trim(), rest: match[2] ?? "" };
}
