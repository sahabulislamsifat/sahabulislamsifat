/**
 * Check whether an image URL matches Next.js <Image> optimization allowlists
 * (local static assets or Cloudflare R2 / custom domain hosts).
 */
export function isOptimizableImageSrc(src: string | null | undefined): boolean {
  const trimmed = src?.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const { protocol, hostname } = new URL(trimmed);
    if (protocol !== "https:") return false;
    const host = hostname.toLowerCase();
    return (
      host.endsWith(".r2.dev") ||
      host === "sahabulislamsifat.me" ||
      host.endsWith(".sahabulislamsifat.me")
    );
  } catch {
    return false;
  }
}
