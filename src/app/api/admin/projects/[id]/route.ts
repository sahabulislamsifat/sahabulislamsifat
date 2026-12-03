import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { projectPatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, projectPatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const project = await tx.project.update({
        where: { id },
        data: {
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.titleBn !== undefined
            ? { titleBn: normalizeOptionalBn(input.titleBn) }
            : {}),
          ...(input.tagline !== undefined ? { tagline: input.tagline } : {}),
          ...(input.taglineBn !== undefined
            ? { taglineBn: normalizeOptionalBn(input.taglineBn) }
            : {}),
          ...(input.overview !== undefined ? { overview: input.overview } : {}),
          ...(input.overviewBn !== undefined
            ? { overviewBn: normalizeOptionalBn(input.overviewBn) }
            : {}),
          ...(input.role !== undefined ? { role: input.role } : {}),
          ...(input.roleBn !== undefined
            ? { roleBn: normalizeOptionalBn(input.roleBn) }
            : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.productType !== undefined
            ? { productType: input.productType }
            : {}),
          ...(input.productTypeBn !== undefined
            ? { productTypeBn: normalizeOptionalBn(input.productTypeBn) }
            : {}),
          ...(input.statusLabel !== undefined
            ? { statusLabel: input.statusLabel }
            : {}),
          ...(input.statusLabelBn !== undefined
            ? { statusLabelBn: normalizeOptionalBn(input.statusLabelBn) }
            : {}),
          ...(input.previewVariant !== undefined
            ? { previewVariant: input.previewVariant }
            : {}),
          ...(input.liveUrl !== undefined ? { liveUrl: input.liveUrl } : {}),
          ...(input.repoUrl !== undefined ? { repoUrl: input.repoUrl } : {}),
          ...(input.techStack !== undefined
            ? { techStack: input.techStack }
            : {}),
          ...(input.layersTouched !== undefined
            ? { layersTouched: input.layersTouched }
            : {}),
          ...(input.caseStudyMd !== undefined
            ? { caseStudyMd: input.caseStudyMd }
            : {}),
          ...(input.caseStudyMdBn !== undefined
            ? { caseStudyMdBn: normalizeOptionalBn(input.caseStudyMdBn) }
            : {}),
          ...(input.featured !== undefined ? { featured: input.featured } : {}),
          ...(input.showInMobileShowcase !== undefined
            ? { showInMobileShowcase: input.showInMobileShowcase }
            : {}),
          ...(input.isPublished !== undefined
            ? { isPublished: input.isPublished }
            : {}),
          ...(input.sortOrder !== undefined
            ? { sortOrder: input.sortOrder }
            : {}),
          ...(input.coverImageUrl !== undefined
            ? { coverImageUrl: input.coverImageUrl }
            : {}),
          ...(input.galleryUrls !== undefined
            ? { galleryUrls: input.galleryUrls }
            : {}),
          ...(input.coverMediaId !== undefined
            ? { coverMediaId: input.coverMediaId }
            : {}),
        },
        include: {
          coverMedia: {
            select: { id: true, url: true, filename: true, altText: true },
          },
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_PROJECT",
        target: `Project: ${project.title}`,
        summary: `Updated project ${project.title} (pending publish).`,
      });

      return { project, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();
    const { id } = await context.params;

    const result = await db.$transaction(async (tx) => {
      const removed = await tx.project.delete({
        where: { id },
        select: { id: true, title: true },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_PROJECT",
        target: `Project: ${removed.title}`,
        summary: `Removed project ${removed.title} (pending publish).`,
      });

      return { deleted: true, id: removed.id, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
