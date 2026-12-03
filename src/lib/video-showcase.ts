import { z } from "zod";
import { videoShowcaseSchema } from "@/lib/validations";

export type ExternalVideoProvider = "youtube" | "vimeo" | "google-drive";

export interface ParsedExternalVideo {
  provider: ExternalVideoProvider;
  embedUrl: string;
}

const VIDEO_ID = /^[A-Za-z0-9_-]{6,64}$/;

/** Convert only known HTTPS provider URLs into privacy-enhanced embed URLs. */
export function parseExternalVideoUrl(raw: string): ParsedExternalVideo | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = url.pathname === "/watch"
      ? url.searchParams.get("v")
      : parts[0] === "embed" || parts[0] === "shorts"
        ? parts[1]
        : null;
    if (!id || !VIDEO_ID.test(id)) return null;
    return { provider: "youtube", embedUrl: `https://www.youtube-nocookie.com/embed/${id}` };
  }
  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    if (!id || !VIDEO_ID.test(id)) return null;
    return { provider: "youtube", embedUrl: `https://www.youtube-nocookie.com/embed/${id}` };
  }
  if (["vimeo.com", "player.vimeo.com"].includes(host)) {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = host === "player.vimeo.com" && parts[0] === "video" ? parts[1] : parts[0];
    if (!id || !/^\d{5,15}$/.test(id)) return null;
    return { provider: "vimeo", embedUrl: `https://player.vimeo.com/video/${id}` };
  }
  if (host === "drive.google.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const pathId = parts[0] === "file" && parts[1] === "d" ? parts[2] : null;
    const id = pathId ?? url.searchParams.get("id");
    if (!id || !/^[A-Za-z0-9_-]{10,128}$/.test(id)) return null;
    return { provider: "google-drive", embedUrl: `https://drive.google.com/file/d/${id}/preview` };
  }
  return null;
}

export function normalizeVideoShowcaseInput(raw: unknown): VideoShowcaseInput {
  const parsed = videoShowcaseSchema.parse(raw);
  if (parsed.sourceType === "R2") {
    if (!parsed.r2Key?.startsWith("videos/") || parsed.r2Key.includes("..")) {
      throw new z.ZodError([
        { code: "custom", path: ["r2Key"], message: "Choose a video uploaded to this R2 bucket." },
      ]);
    }
    if (!parsed.mimeType || !parsed.sizeBytes) {
      throw new z.ZodError([
        { code: "custom", path: ["mimeType"], message: "R2 videos need a supported MIME type and file size." },
      ]);
    }
    return parsed;
  }

  const external = parseExternalVideoUrl(parsed.videoUrl);
  if (!external) {
    throw new z.ZodError([
      { code: "custom", path: ["videoUrl"], message: "Use a supported HTTPS YouTube, Vimeo, or Google Drive video URL." },
    ]);
  }
  return {
    ...parsed,
    videoUrl: external.embedUrl,
    r2Key: null,
    mimeType: null,
    sizeBytes: null,
  };
}

export type VideoShowcaseInput = z.infer<typeof videoShowcaseSchema>;
