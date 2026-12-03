import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { projectSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const projects = await db.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: {
        coverMedia: {
          select: { id: true, url: true, filename: true, altText: true },
        },
      },
    });
    return NextResponse.json({ projects }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, projectSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          slug: input.slug,
          title: input.title,
          titleBn: normalizeOptionalBn(input.titleBn),
          tagline: input.tagline,
          taglineBn: normalizeOptionalBn(input.taglineBn),
          overview: input.overview,
          overviewBn: normalizeOptionalBn(input.overviewBn),
          role: input.role,
          roleBn: normalizeOptionalBn(input.roleBn),
          category: input.category,
          productType: input.productType,
          productTypeBn: normalizeOptionalBn(input.productTypeBn),
          statusLabel: input.statusLabel,
          statusLabelBn: normalizeOptionalBn(input.statusLabelBn),
          previewVariant: input.previewVariant,
          liveUrl: input.liveUrl ?? null,
          repoUrl: input.repoUrl ?? null,
          techStack: input.techStack,
          layersTouched: input.layersTouched,
          caseStudyMd: input.caseStudyMd,
          caseStudyMdBn: normalizeOptionalBn(input.caseStudyMdBn),
          featured: input.featured,
          showInMobileShowcase: input.showInMobileShowcase,
          isPublished: input.isPublished,
          sortOrder: input.sortOrder,
          coverImageUrl: input.coverImageUrl ?? null,
          galleryUrls: input.galleryUrls,
          coverMediaId: input.coverMediaId ?? null,
        },
        include: {
          coverMedia: {
            select: { id: true, url: true, filename: true, altText: true },
          },
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_PROJECT",
        target: `Project: ${project.title}`,
        summary: `Added project ${project.title} (/${project.slug}) pending publish.`,
      });

      return { project, revision };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
