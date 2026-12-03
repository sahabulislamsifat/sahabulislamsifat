/** Returns true only for HTTPS image URLs or local public images. */
export function isSafeImageUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || /[\u0000-\u001f\\]/.test(value)) return false;

  if (value.startsWith("/images/")) {
    if (value.startsWith("//")) return false;
    const pathname = value.split(/[?#]/, 1)[0];
    try {
      const segments = decodeURIComponent(pathname).split("/");
      return segments.every((segment) => segment !== "." && segment !== "..");
    } catch {
      return false;
    }
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

