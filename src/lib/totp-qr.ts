import QRCode from "qrcode";

/**
 * Generate a local crisp monochrome SVG string for an `otpauth://` URI.
 * Runs purely locally in-memory without calling any external QR API.
 */
export async function generateTotpQrSvg(otpAuthUri: string): Promise<string> {
  const normalized = otpAuthUri.trim();
  if (!normalized.startsWith("otpauth://")) {
    throw new Error("TOTP QR generation requires a valid otpauth:// URI.");
  }

  return QRCode.toString(normalized, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    width: 184,
    color: {
      dark: "#090b0f",
      light: "#ffffff",
    },
  });
}

/** Encode an SVG string safely into an `<img>`-compatible data URI. */
export function svgToDataUrl(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}
