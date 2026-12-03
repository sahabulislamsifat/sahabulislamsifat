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
import { certificateSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const certificates = await db.certificate.findMany({
      orderBy: [{ sortOrder: "asc" }, { issuedLabel: "desc" }, { title: "asc" }],
      include: {
        previewMedia: {
          select: { id: true, url: true, filename: true, altText: true },
        },
      },
    });
    return NextResponse.json({ certificates }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, certificateSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const driveFileId = extractGoogleDriveFileId(input.driveUrl);

    const result = await db.$transaction(async (tx) => {
      const certificate = await tx.certificate.create({
        data: {
          title: input.title,
          titleBn: normalizeOptionalBn(input.titleBn),
          issuer: input.issuer,
          issuerBn: normalizeOptionalBn(input.issuerBn),
          issuedLabel: input.issuedLabel,
          issuedLabelBn: normalizeOptionalBn(input.issuedLabelBn),
          category: input.category,
          driveUrl: input.driveUrl,
          driveFileId,
          previewMediaId: input.previewMediaId ?? null,
          summary: normalizeOptionalBn(input.summary),
          summaryBn: normalizeOptionalBn(input.summaryBn),
          sortOrder: input.sortOrder,
          isVisible: input.isVisible,
        },
        include: {
          previewMedia: {
            select: { id: true, url: true, filename: true, altText: true },
          },
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_CERTIFICATE",
        target: `Certificate: ${certificate.title}`,
        summary: `Added certificate ${certificate.title} (${certificate.issuer}).`,
      });

      return { certificate, revision };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
