import {
  buildGoogleDrivePreviewUrl,
  extractGoogleDriveFileId,
  validateSafeCertificateUrl,
} from "@/lib/drive";

export interface PublicCertificate {
  id: string;
  title: string;
  titleBn: string | null;
  issuer: string;
  issuerBn: string | null;
  issuedLabel: string;
  issuedLabelBn?: string | null;
  category: string;
  summary: string | null;
  summaryBn?: string | null;
  driveUrl: string;
  driveFileId: string | null;
  previewImageUrl: string | null;
  previewMediaAlt: string | null;
}

export type ResolvedCertificatePreview =
  | {
      kind: "image";
      src: string;
      alt: string;
    }
  | {
      kind: "drive-iframe";
      embedUrl: string;
      fileId: string;
    }
  | {
      kind: "external-only";
    };

/**
 * Resolve the preview surface for a public certificate:
 * 1. Explicit uploaded R2 / safe HTTPS image thumbnail
 * 2. Sanitized Google Drive `/preview` iframe derived purely from a valid Drive file ID
 * 3. External-only fallback (still safely links via HTTPS with `rel="noopener noreferrer"`)
 */
export function resolveCertificatePreviewMedia(certificate: {
  title: string;
  driveUrl: string;
  driveFileId?: string | null;
  previewImageUrl?: string | null;
  previewMediaAlt?: string | null;
}): ResolvedCertificatePreview {
  const imageUrl = certificate.previewImageUrl?.trim();
  if (imageUrl && (imageUrl.startsWith("/") || validateSafeCertificateUrl(imageUrl))) {
    return {
      kind: "image",
      src: imageUrl,
      alt: certificate.previewMediaAlt?.trim() || `${certificate.title} certificate preview`,
    };
  }

  const parsedFileId =
    certificate.driveFileId?.trim() ||
    extractGoogleDriveFileId(certificate.driveUrl);

  if (parsedFileId && /^[a-zA-Z0-9_-]{10,}$/.test(parsedFileId)) {
    return {
      kind: "drive-iframe",
      embedUrl: buildGoogleDrivePreviewUrl(parsedFileId),
      fileId: parsedFileId,
    };
  }

  return { kind: "external-only" };
}

export function hasVisibleCertificates(
  certificates: ReadonlyArray<{ isVisible?: boolean }>
): boolean {
  return certificates.some((entry) => entry.isVisible !== false);
}
