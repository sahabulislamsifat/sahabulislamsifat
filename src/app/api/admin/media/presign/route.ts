import { NextRequest, NextResponse } from "next/server";
import { ownerAuthErrorResponse, requireOwnerSession } from "@/lib/auth";
import { createPresignedMediaUpload, isR2Configured } from "@/lib/r2";
import { presignMediaSchema } from "@/lib/validations";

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

    const parsed = presignMediaSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid media metadata.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const presigned = await createPresignedMediaUpload(parsed.data);
    return NextResponse.json(presigned, { status: 200 });
  } catch (error) {
    return ownerAuthErrorResponse(error);
  }
}
