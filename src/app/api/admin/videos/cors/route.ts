import { NextResponse } from "next/server";
import { ownerAuthErrorResponse, requireOwnerSession } from "@/lib/auth";
import { configureR2BucketCors, getR2BucketCorsStatus, isR2Configured } from "@/lib/r2";

export async function GET() {
  try {
    await requireOwnerSession();
    if (!isR2Configured()) {
      return NextResponse.json({ error: "Cloudflare R2 is not configured.", configured: false }, { status: 503 });
    }
    return NextResponse.json(await getR2BucketCorsStatus(), { status: 200 });
  } catch (error) {
    return ownerAuthErrorResponse(error);
  }
}

export async function POST() {
  try {
    await requireOwnerSession();
    if (!isR2Configured()) {
      return NextResponse.json({ error: "Cloudflare R2 is not configured." }, { status: 503 });
    }
    await configureR2BucketCors();
    return NextResponse.json(await getR2BucketCorsStatus(), { status: 200 });
  } catch (error) {
    return ownerAuthErrorResponse(error);
  }
}
