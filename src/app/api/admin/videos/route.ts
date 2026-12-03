import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { isR2Configured } from "@/lib/r2";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { normalizeVideoShowcaseInput } from "@/lib/video-showcase";
import { videoShowcaseSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const videos = await db.videoShowcase.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: { posterMedia: { select: { url: true } } },
    });
    return NextResponse.json({ videos }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();
    const parsedBody = await readValidatedJson(request, videoShowcaseSchema);
    if (!parsedBody.ok) return parsedBody.response;
    const input = normalizeVideoShowcaseInput(parsedBody.data);
    if (input.sourceType === "R2" && !isR2Configured()) {
      return NextResponse.json({ error: "Cloudflare R2 is not configured." }, { status: 503 });
    }
    if (input.posterMediaId) {
      const poster = await db.mediaAsset.findUnique({ where: { id: input.posterMediaId }, select: { url: true } });
      if (!poster) return NextResponse.json({ error: "Poster image was not found." }, { status: 400 });
      input.posterUrl = poster.url;
    }
    const result = await db.$transaction(async (tx) => {
      const video = await tx.videoShowcase.create({
        data: {
          ...input,
          titleBn: normalizeOptionalBn(input.titleBn),
          captionBn: normalizeOptionalBn(input.captionBn),
          categoryBn: normalizeOptionalBn(input.categoryBn),
          r2Key: input.sourceType === "R2" ? input.r2Key : null,
        },
      });
      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_VIDEO",
        target: `Video: ${video.title}`,
        summary: `Added video demo ${video.title} pending publish.`,
      });
      return { video, revision };
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
