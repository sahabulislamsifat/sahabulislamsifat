import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { extractGoogleDriveFileId } from "@/lib/drive";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { certificatePatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, certificatePatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;
    const nextDriveFileId =
      input.driveUrl !== undefined
        ? extractGoogleDriveFileId(input.driveUrl)
        : undefined;

    const result = await db.$transaction(async (tx) => {
      const certificate = await tx.certificate.update({
        where: { id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.titleBn !== undefined
            ? { titleBn: normalizeOptionalBn(input.titleBn) }
            : {}),
          ...(input.issuer !== undefined ? { issuer: input.issuer } : {}),
          ...(input.issuerBn !== undefined
            ? { issuerBn: normalizeOptionalBn(input.issuerBn) }
            : {}),
          ...(input.issuedLabel !== undefined
            ? { issuedLabel: input.issuedLabel }
            : {}),
          ...(input.issuedLabelBn !== undefined
            ? { issuedLabelBn: normalizeOptionalBn(input.issuedLabelBn) }
            : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.driveUrl !== undefined
            ? {
                driveUrl: input.driveUrl,
                driveFileId: nextDriveFileId ?? null,
              }
            : {}),
          ...(input.previewMediaId !== undefined
            ? { previewMediaId: input.previewMediaId }
            : {}),
          ...(input.summary !== undefined
            ? { summary: normalizeOptionalBn(input.summary) }
            : {}),
          ...(input.summaryBn !== undefined
            ? { summaryBn: normalizeOptionalBn(input.summaryBn) }
            : {}),
          ...(input.sortOrder !== undefined
            ? { sortOrder: input.sortOrder }
            : {}),
          ...(input.isVisible !== undefined
            ? { isVisible: input.isVisible }
            : {}),
        },
        include: {
          previewMedia: {
            select: { id: true, url: true, filename: true, altText: true },
          },
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_CERTIFICATE",
        target: `Certificate: ${certificate.title}`,
        summary: `Updated certificate ${certificate.title}.`,
      });

      return { certificate, revision };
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
      const removed = await tx.certificate.delete({
        where: { id },
        select: { id: true, title: true },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_CERTIFICATE",
        target: `Certificate: ${removed.title}`,
        summary: `Removed certificate ${removed.title}.`,
      });

      return { deleted: true, id: removed.id, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
