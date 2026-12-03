import { NextRequest, NextResponse } from "next/server";
import { ownerAuthErrorResponse, requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { isR2Configured, uploadMediaBufferToR2 } from "@/lib/r2";
import {
  type AllowedMediaMimeType,
  validateServerUploadMetadata,
} from "@/lib/validations";

function parseOptionalInt(raw: FormDataEntryValue | null): number | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 16384) return null;
  return parsed;
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    if (!isR2Configured()) {
      return NextResponse.json(
        { error: "Cloudflare R2 storage is not configured." },
        { status: 503 }
      );
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "Expected multipart/form-data upload payload." },
        { status: 400 }
      );
    }

    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: "Missing image file field in upload form." },
        { status: 400 }
      );
    }

    const altRaw = formData.get("altText");
    const altText =
      typeof altRaw === "string" && altRaw.trim().length > 0
        ? altRaw.trim()
        : fileEntry.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");

    const metadataCheck = validateServerUploadMetadata({
      filename: fileEntry.name,
      mimeType: fileEntry.type,
      sizeBytes: fileEntry.size,
      width: parseOptionalInt(formData.get("width")),
      height: parseOptionalInt(formData.get("height")),
      altText,
    });

    if (!metadataCheck.success) {
      return NextResponse.json(
        {
          error:
            metadataCheck.error.issues[0]?.message ??
            "Unsupported media file type or size (max 4 MB).",
          issues: metadataCheck.error.issues,
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await fileEntry.arrayBuffer());
    const uploaded = await uploadMediaBufferToR2({
      filename: metadataCheck.data.filename,
      mimeType: metadataCheck.data.mimeType as AllowedMediaMimeType,
      body: buffer,
    });

    const asset = await db.$transaction(async (tx) => {
      const created = await tx.mediaAsset.create({
        data: {
          key: uploaded.key,
          url: uploaded.publicUrl,
          filename: metadataCheck.data.filename,
          mimeType: metadataCheck.data.mimeType,
          sizeBytes: metadataCheck.data.sizeBytes,
          width: metadataCheck.data.width ?? null,
          height: metadataCheck.data.height ?? null,
          altText: metadataCheck.data.altText ?? null,
        },
      });

      await tx.activityLog.create({
        data: {
          action: "UPLOAD_MEDIA",
          target: `Media: ${created.filename}`,
          summary: `Uploaded ${created.mimeType} (${created.sizeBytes} bytes) to R2 key ${created.key}.`,
        },
      });

      return created;
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    return ownerAuthErrorResponse(error);
  }
}
