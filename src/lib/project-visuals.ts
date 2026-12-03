import { existsSync } from "node:fs";
import path from "node:path";
import { isSafeImageUrl } from "@/lib/image-url";

const PROJECT_IMAGE_EXTENSIONS = ["png", "webp", "jpg", "jpeg"] as const;

/**
 * Resolves a project showcase image URL strictly on the server:
 * 1. Explicit CMS cover image URL
 * 2. Existing MediaAsset relation URL
 * 3. Local verified capture under `public/images/projects/<slug>.(png|webp|jpg)`
 * 4. `null` when unavailable (renders animated architectural UI console fallback)
 */
export function resolveProjectVisualUrl(
  slug: string,
  coverImageUrl?: string | null,
  coverMediaUrl?: string | null
): string | null {
  for (const candidate of [coverImageUrl, coverMediaUrl]) {
    const override = candidate?.trim();
    if (!override || !isSafeImageUrl(override)) continue;
    if (override.startsWith("/images/")) {
      const publicPath = path.join(
        process.cwd(),
        "public",
        override.split(/[?#]/, 1)[0].replace(/^\/+/, "")
      );
      if (existsSync(publicPath)) return override;
    } else {
      return override;
    }
  }

  const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "");
  if (!cleanSlug) {
    return null;
  }

  for (const ext of PROJECT_IMAGE_EXTENSIONS) {
    const relative = `/images/projects/${cleanSlug}.${ext}`;
    const publicPath = path.join(process.cwd(), "public", relative.slice(1));
    if (existsSync(publicPath)) {
      return relative;
    }
  }

  return null;
}
