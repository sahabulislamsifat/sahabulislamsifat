import crypto from "node:crypto";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { AllowedMediaMimeType } from "@/lib/validations";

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
