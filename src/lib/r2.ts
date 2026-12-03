import crypto from "node:crypto";
import {
  DeleteObjectCommand,
  GetBucketCorsCommand,
  PutObjectCommand,
  PutBucketCorsCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { AllowedMediaMimeType } from "@/lib/validations";

export const VIDEO_MIME_TYPES = ["video/mp4", "video/webm"] as const;
export const MAX_VIDEO_SIZE_BYTES = 100 * 1024 * 1024;
export const R2_VIDEO_CORS_ORIGINS = [
  "https://sahabulislamsifat.me",
  "https://sahabulislamsifat.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
] as const;

const MIME_TO_EXT: Record<AllowedMediaMimeType, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

export const PRESIGN_EXPIRY_SECONDS = 60;

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID?.trim() &&
      process.env.R2_ACCESS_KEY_ID?.trim() &&
      process.env.R2_SECRET_ACCESS_KEY?.trim() &&
      process.env.R2_BUCKET_NAME?.trim() &&
      process.env.R2_PUBLIC_BASE_URL?.trim()
  );
}

export function getR2Config(): R2Config {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();
  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL?.trim().replace(
    /\/+$/,
    ""
  );

  if (
    !accountId ||
    !accessKeyId ||
    !secretAccessKey ||
    !bucketName ||
    !publicBaseUrl
  ) {
    throw new Error("Cloudflare R2 environment variables are not configured.");
  }

  if (
    /^https?:\/\//i.test(accountId) ||
    accountId.includes("/") ||
    !/^[a-z0-9_-]{8,64}$/i.test(accountId)
  ) {
    throw new Error(
      "R2_ACCOUNT_ID appears invalid; expected the 32-character Cloudflare account hash without https:// or slashes."
    );
  }

  let parsedPublicUrl: URL;
  try {
    parsedPublicUrl = new URL(publicBaseUrl);
  } catch {
    throw new Error(
      "R2_PUBLIC_BASE_URL must be a valid https:// public bucket or custom domain URL."
    );
  }
  if (
    parsedPublicUrl.protocol !== "https:" &&
    parsedPublicUrl.protocol !== "http:"
  ) {
    throw new Error("R2_PUBLIC_BASE_URL must use http or https protocol.");
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
  };
}

export function sanitizeAssetSlug(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return slug || "asset";
}

/** Generate collision-safe R2 key matching media/{yyyy}/{mm}/{id}-{slug}.{ext}. */
export function buildMediaObjectKey(
  filename: string,
  mimeType: AllowedMediaMimeType,
  now = new Date(),
  uniqueId = crypto.randomBytes(6).toString("hex")
): string {
  const yyyy = now.getUTCFullYear().toString();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const slug = sanitizeAssetSlug(filename);
  const ext = MIME_TO_EXT[mimeType];
  return `media/${yyyy}/${mm}/${uniqueId}-${slug}.${ext}`;
}

export function createR2Client(config = getR2Config()): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

export async function createPresignedMediaUpload(input: {
  filename: string;
  mimeType: AllowedMediaMimeType;
  sizeBytes: number;
}): Promise<{
  uploadUrl: string;
  key: string;
  publicUrl: string;
  expiresIn: number;
}> {
  const config = getR2Config();
  const client = createR2Client(config);
  const key = buildMediaObjectKey(input.filename, input.mimeType);

  const command = new PutObjectCommand({
    Bucket: config.bucketName,
    Key: key,
    ContentType: input.mimeType,
    ContentLength: input.sizeBytes,
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: PRESIGN_EXPIRY_SECONDS,
  });

  return {
    uploadUrl,
    key,
    publicUrl: `${config.publicBaseUrl}/${key}`,
    expiresIn: PRESIGN_EXPIRY_SECONDS,
  };
}

export async function createPresignedVideoUpload(input: {
  filename: string;
  mimeType: (typeof VIDEO_MIME_TYPES)[number];
  sizeBytes: number;
}): Promise<{ uploadUrl: string; key: string; videoUrl: string; expiresIn: number }> {
  if (!VIDEO_MIME_TYPES.includes(input.mimeType)) {
    throw new Error("Video MIME type must be video/mp4 or video/webm.");
  }
  if (!Number.isInteger(input.sizeBytes) || input.sizeBytes < 1 || input.sizeBytes > MAX_VIDEO_SIZE_BYTES) {
    throw new Error("Video must be between 1 byte and 100 MB.");
  }

  const config = getR2Config();
  const client = createR2Client(config);
  const extension = input.mimeType === "video/mp4" ? "mp4" : "webm";
  const slug = sanitizeAssetSlug(input.filename).slice(0, 60);
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const key = `videos/${yyyy}/${mm}/${crypto.randomUUID()}-${slug}.${extension}`;
  const command = new PutObjectCommand({
    Bucket: config.bucketName,
    Key: key,
    ContentType: input.mimeType,
    ContentLength: input.sizeBytes,
  });
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: PRESIGN_EXPIRY_SECONDS });

  return {
    uploadUrl,
    key,
    videoUrl: `${config.publicBaseUrl}/${key}`,
    expiresIn: PRESIGN_EXPIRY_SECONDS,
  };
}

export async function getR2BucketCorsStatus(): Promise<{
  configured: boolean;
  origins: string[];
  methods: string[];
}> {
  const config = getR2Config();
  const client = createR2Client(config);
  try {
    const result = await client.send(new GetBucketCorsCommand({ Bucket: config.bucketName }));
    const rules = result.CORSRules ?? [];
    const origins = Array.from(new Set(rules.flatMap((rule) => rule.AllowedOrigins ?? [])));
    const methods = Array.from(new Set(rules.flatMap((rule) => rule.AllowedMethods ?? [])));
    return {
      configured: R2_VIDEO_CORS_ORIGINS.every((origin) => origins.includes(origin)) && ["GET", "HEAD", "PUT"].every((method) => methods.includes(method)),
      origins,
      methods,
    };
  } catch (error) {
    if (error && typeof error === "object" && "name" in error && error.name === "NoSuchCORSConfiguration") {
      return { configured: false, origins: [], methods: [] };
    }
    throw error;
  }
}

export async function configureR2BucketCors(): Promise<void> {
  const config = getR2Config();
  const client = createR2Client(config);
  await client.send(
    new PutBucketCorsCommand({
      Bucket: config.bucketName,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: [...R2_VIDEO_CORS_ORIGINS],
            AllowedMethods: ["GET", "HEAD", "PUT"],
            AllowedHeaders: ["*"],
            ExposeHeaders: ["ETag"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    })
  );
}

export async function uploadMediaBufferToR2(input: {
  filename: string;
  mimeType: AllowedMediaMimeType;
  body: Buffer;
}): Promise<{
  key: string;
  publicUrl: string;
}> {
  const config = getR2Config();
  const client = createR2Client(config);
  const key = buildMediaObjectKey(input.filename, input.mimeType);

  await client.send(
    new PutObjectCommand({
      Bucket: config.bucketName,
      Key: key,
      Body: input.body,
      ContentType: input.mimeType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return {
    key,
    publicUrl: `${config.publicBaseUrl}/${key}`,
  };
}

export async function deleteR2Object(key: string): Promise<void> {
  const config = getR2Config();
  const client = createR2Client(config);

  await client.send(
    new DeleteObjectCommand({
      Bucket: config.bucketName,
      Key: key,
    })
  );
}
