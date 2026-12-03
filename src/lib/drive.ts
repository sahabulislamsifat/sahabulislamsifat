const SAFE_DRIVE_HOSTS = new Set([
  "drive.google.com",
  "docs.google.com",
]);

/**
 * Validate certificate external URLs safely: HTTPS only, non-empty host,
 * rejecting javascript:, data:, or relative traversal paths.
 */
export function validateSafeCertificateUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

/**
 * Extract the canonical Google Drive file/folder ID from common share links
 * so public views can construct safe `/preview` embed URLs without saving raw scripts.
 */
export function extractGoogleDriveFileId(rawUrl: string): string | null {
  if (!validateSafeCertificateUrl(rawUrl)) {
    return null;
  }

  try {
    const parsed = new URL(rawUrl.trim());
    const hostname = parsed.hostname.toLowerCase();
    if (!SAFE_DRIVE_HOSTS.has(hostname)) {
      return null;
    }

    // Pattern 1: /file/d/<FILE_ID>/view or /document/d/<FILE_ID>/edit etc.
    const fileMatch = parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
    if (fileMatch?.[1]) {
      return fileMatch[1];
    }

    // Pattern 2: /drive/folders/<FOLDER_ID>
    const folderMatch = parsed.pathname.match(
      /\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]{10,})/
    );
    if (folderMatch?.[1]) {
      return folderMatch[1];
    }

    // Pattern 3: /open?id=<FILE_ID> or /uc?id=<FILE_ID>
    const queryId = parsed.searchParams.get("id")?.trim();
    if (queryId && /^[a-zA-Z0-9_-]{10,}$/.test(queryId)) {
      return queryId;
    }

    return null;
  } catch {
    return null;
  }
}

export function buildGoogleDrivePreviewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
}
