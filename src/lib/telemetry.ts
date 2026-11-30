export type TrackDevice = "desktop" | "mobile";

const BOT_USER_AGENT_PATTERN =
  /\b([a-z0-9_-]*(?:bot|crawler|spider)|slurp|bingpreview|facebookexternalhit|whatsapp|ia_archiver)\b|^(curl|wget|python-requests|python-urllib|httpx|aiohttp|go-http-client|axios|node-fetch|undici|postmanruntime|insomnia)\b/i;

/**
 * Normalize a public portfolio path by collapsing trailing slashes while
 * rejecting admin, API, traversal, query, or external URL values.
 */
export function normalizeTrackPath(rawPath: string): string | null {
  const trimmed = rawPath.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("?") ||
    trimmed.includes("#") ||
    trimmed.includes("..")
  ) {
    return null;
  }

  const normalized = trimmed.length > 1 ? trimmed.replace(/\/+$/, "") : trimmed;
  if (
    normalized === "/admin" ||
    normalized.startsWith("/admin/") ||
    normalized === "/api" ||
    normalized.startsWith("/api/") ||
    normalized.startsWith("/_next/")
  ) {
    return null;
  }

  return normalized;
}

/**
 * Strip URL path, query parameters, fragments, credentials, and ports so only
 * a lowercase external hostname is ever stored in telemetry.
 */
export function normalizeReferrerHost(
  rawReferrer: string | null | undefined,
  currentHost?: string | null
): string | null {
  if (!rawReferrer) {
    return null;
  }

  const trimmed = rawReferrer.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    const hostname = parsed.hostname.trim().toLowerCase();
    if (!hostname) {
      return null;
    }

    if (currentHost) {
      const normalizedSelf = currentHost.split(":")[0]?.trim().toLowerCase();
      if (normalizedSelf && hostname === normalizedSelf) {
        return null;
      }
    }

    return hostname.slice(0, 120);
  } catch {
    return null;
  }
}

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) {
    return false;
  }
  return BOT_USER_AGENT_PATTERN.test(userAgent);
}

export function detectTrackDevice(
  viewportWidth: number,
  userAgent?: string | null
): TrackDevice {
  if (viewportWidth > 0 && viewportWidth < 768) {
    return "mobile";
  }
  if (userAgent && /android|iphone|ipad|ipod|mobile/i.test(userAgent)) {
    return "mobile";
  }
  return "desktop";
}
