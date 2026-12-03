import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { nowEntryPatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, nowEntryPatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const entry = await tx.nowEntry.update({
        where: { id },
        data: {
          ...(input.bucket !== undefined ? { bucket: input.bucket } : {}),
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.titleBn !== undefined
            ? { titleBn: normalizeOptionalBn(input.titleBn) }
            : {}),
          ...(input.detail !== undefined ? { detail: input.detail } : {}),
          ...(input.detailBn !== undefined
            ? { detailBn: normalizeOptionalBn(input.detailBn) }
            : {}),
          ...(input.sortOrder !== undefined
            ? { sortOrder: input.sortOrder }
            : {}),
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_NOW",
        target: `Now: ${entry.bucket}`,
        summary: `Updated /now entry "${entry.title}".`,
      });

      return { entry, revision };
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
      const removed = await tx.nowEntry.delete({
        where: { id },
        select: { id: true, bucket: true, title: true },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_NOW",
        target: `Now: ${removed.bucket}`,
        summary: `Removed /now entry "${removed.title}".`,
      });

      return { deleted: true, id: removed.id, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
