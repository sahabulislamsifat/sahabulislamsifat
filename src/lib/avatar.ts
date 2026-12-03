import { existsSync } from "node:fs";
import path from "node:path";
import type { SiteConfigPayload } from "@/lib/validations";

export type SurfaceImageSlot = keyof SiteConfigPayload["identity"]["mediaSlots"];

/**
 * Resolves a configured avatar URL into a browser-safe `src` without triggering
 * network 404 console errors when a default local asset path (`/images/portrait.jpg`)
 * has not been placed into `public/` yet.
 */
export function resolveRenderableAvatarUrl(
  avatarUrl: string | null | undefined
): string | null {
  const trimmed = avatarUrl?.trim();
  if (!trimmed) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("/images/") && !trimmed.includes("..")) {
    const publicFile = path.join(
      process.cwd(),
      "public",
      trimmed.replace(/^\/+/, "")
    );
    return existsSync(publicFile) ? trimmed : null;
  }

  return null;
}

/** Resolve a per-surface image while preserving the universal portrait fallback. */
export function resolveSurfaceImageUrl(
  siteConfig: SiteConfigPayload,
  slot: SurfaceImageSlot
): string | null {
  const slotUrl = siteConfig.identity.mediaSlots[slot];
  const fallbackUrl =
    slot === "ogBannerUrl"
      ? siteConfig.seo.ogImageUrl
      : siteConfig.identity.avatarUrl;
  return (
    resolveRenderableAvatarUrl(slotUrl) ??
    resolveRenderableAvatarUrl(fallbackUrl)
  );
}
