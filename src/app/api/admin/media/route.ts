import { NextRequest, NextResponse } from "next/server";
import { ownerAuthErrorResponse, requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getR2Config, isR2Configured } from "@/lib/r2";
import { confirmMediaSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();

    const assets = await db.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ assets }, { status: 200 });
  } catch (error) {
    return ownerAuthErrorResponse(error);
  }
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

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = confirmMediaSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid media payload.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { publicBaseUrl } = getR2Config();
    const expectedUrl = `${publicBaseUrl}/${parsed.data.key}`;
    if (parsed.data.url !== expectedUrl) {
      return NextResponse.json(
        { error: "Media URL must match configured R2 public base URL and key." },
        { status: 400 }
      );
    }

    const asset = await db.$transaction(async (tx) => {
      const created = await tx.mediaAsset.create({
        data: {
          key: parsed.data.key,
          url: parsed.data.url,
          filename: parsed.data.filename,
          mimeType: parsed.data.mimeType,
          sizeBytes: parsed.data.sizeBytes,
          width: parsed.data.width ?? null,
          height: parsed.data.height ?? null,
          altText: parsed.data.altText ?? null,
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
