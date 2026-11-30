import { NextRequest, NextResponse } from "next/server";
import { ownerAuthErrorResponse, requireOwnerSession } from "@/lib/auth";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { db } from "@/lib/db";
import { deleteR2Object, isR2Configured } from "@/lib/r2";
import { mediaAltTextSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const body = await readValidatedJson(request, mediaAltTextSchema);
    if (!body.ok) {
      return body.response;
    }

    const { id } = await context.params;
    const result = await db.$transaction(async (tx) => {
      const updated = await tx.mediaAsset.update({
        where: { id },
        data: {
          altText: body.data.altText,
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_MEDIA",
        target: `Media: ${updated.filename}`,
        summary: updated.altText
          ? `Updated alt text on ${updated.filename}.`
          : `Cleared alt text on ${updated.filename}.`,
      });

      return { asset: updated, revision };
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

    if (!isR2Configured()) {
      return NextResponse.json(
        { error: "Cloudflare R2 storage is not configured." },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    const asset = await db.mediaAsset.findUnique({
      where: { id },
    });

    if (!asset) {
      return NextResponse.json(
        { error: "Media asset not found." },
        { status: 404 }
      );
    }

    // Delete R2 object first per Section 06 Media Upload Boundary,
    // then remove the MediaAsset row (Project.coverMediaId cascades to NULL).
    await deleteR2Object(asset.key);

    await db.$transaction(async (tx) => {
      await tx.mediaAsset.delete({
        where: { id: asset.id },
      });

      await tx.activityLog.create({
        data: {
          action: "DELETE_MEDIA",
          target: `Media: ${asset.filename}`,
          summary: `Deleted R2 object ${asset.key} and MediaAsset record.`,
        },
      });
    });

    return NextResponse.json({ deleted: true, id: asset.id }, { status: 200 });
  } catch (error) {
    return ownerAuthErrorResponse(error);
  }
}
