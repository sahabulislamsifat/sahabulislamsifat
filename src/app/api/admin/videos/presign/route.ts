import { NextRequest, NextResponse } from "next/server";
import { ownerAuthErrorResponse, requireOwnerSession } from "@/lib/auth";
import { createPresignedVideoUpload, isR2Configured } from "@/lib/r2";
import { videoPresignSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();
    const payload: unknown = await request.json().catch(() => null);
    const parsed = videoPresignSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid video upload." },
        { status: 400 }
      );
    }
    if (!isR2Configured()) {
      return NextResponse.json({ error: "Cloudflare R2 is not configured." }, { status: 503 });
    }
    const upload = await createPresignedVideoUpload(parsed.data);
    return NextResponse.json(upload, { status: 200 });
  } catch (error) {
    return ownerAuthErrorResponse(error);
  }
}
