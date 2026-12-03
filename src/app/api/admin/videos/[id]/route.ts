import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteR2Object } from "@/lib/r2";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { normalizeVideoShowcaseInput } from "@/lib/video-showcase";
import { videoShowcasePatchSchema, videoShowcaseSchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await requireOwnerSession();
    const { id } = await context.params;
    const parsedBody = await readValidatedJson(request, videoShowcasePatchSchema);
    if (!parsedBody.ok) return parsedBody.response;
    const current = await db.videoShowcase.findUnique({ where: { id } });
    if (!current) return NextResponse.json({ error: "Video not found." }, { status: 404 });
    const merged = videoShowcaseSchema.parse({
      slug: current.slug,
      title: current.title,
      titleBn: current.titleBn,
      caption: current.caption,
      captionBn: current.captionBn,
      category: current.category,
      categoryBn: current.categoryBn,
      sourceType: current.sourceType,
      videoUrl: current.videoUrl,
      r2Key: current.r2Key,
      mimeType: current.mimeType,
      sizeBytes: current.sizeBytes,
      durationLabel: current.durationLabel,
      posterMediaId: current.posterMediaId,
      posterUrl: current.posterUrl,
      projectSlug: current.projectSlug,
      showOnProjectCaseStudy: current.showOnProjectCaseStudy,
      showOnWorkDemos: current.showOnWorkDemos,
      showOnStory: current.showOnStory,
      sortOrder: current.sortOrder,
      isVisible: current.isVisible,
      ...parsedBody.data,
    });
    const input = normalizeVideoShowcaseInput(merged);
    if (input.posterMediaId) {
      const poster = await db.mediaAsset.findUnique({ where: { id: input.posterMediaId }, select: { url: true } });
      if (!poster) return NextResponse.json({ error: "Poster image was not found." }, { status: 400 });
      input.posterUrl = poster.url;
    }
    const result = await db.$transaction(async (tx) => {
      const video = await tx.videoShowcase.update({
        where: { id },
        data: {
          ...input,
          titleBn: normalizeOptionalBn(input.titleBn),
          captionBn: normalizeOptionalBn(input.captionBn),
          categoryBn: normalizeOptionalBn(input.categoryBn),
          r2Key: input.sourceType === "R2" ? input.r2Key : null,
        },
      });
      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_VIDEO",
        target: `Video: ${video.title}`,
        summary: `Updated video demo ${video.title} pending publish.`,
      });
      return { video, revision };
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    await requireOwnerSession();
    const { id } = await context.params;
    const current = await db.videoShowcase.findUnique({ where: { id } });
    if (!current) return NextResponse.json({ error: "Video not found." }, { status: 404 });

    // Keep the database row retryable if R2 refuses deletion.
    if (current.sourceType === "R2" && current.r2Key) {
      await deleteR2Object(current.r2Key);
    }
    const result = await db.$transaction(async (tx) => {
      await tx.videoShowcase.delete({ where: { id } });
      return recordDraftMutationInTx(tx, {
        action: "DELETE_VIDEO",
        target: `Video: ${current.title}`,
        summary: `Deleted video demo ${current.title} pending publish.`,
      });
    });
    return NextResponse.json({ deleted: true, revision: result }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
