import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { profileLinkPatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, profileLinkPatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const link = await tx.profileLink.update({
        where: { id },
        data: {
          ...(input.label !== undefined ? { label: input.label } : {}),
          ...(input.labelBn !== undefined
            ? { labelBn: normalizeOptionalBn(input.labelBn) }
            : {}),
          ...(input.handle !== undefined ? { handle: input.handle } : {}),
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.descriptionBn !== undefined
            ? { descriptionBn: normalizeOptionalBn(input.descriptionBn) }
            : {}),
          ...(input.url !== undefined ? { url: input.url } : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.iconKey !== undefined ? { iconKey: input.iconKey } : {}),
          ...(input.featured !== undefined ? { featured: input.featured } : {}),
          ...(input.sortOrder !== undefined
            ? { sortOrder: input.sortOrder }
            : {}),
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_LINK",
        target: `Link: ${link.label}`,
        summary: `Updated profile link ${link.label}.`,
      });

      return { link, revision };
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
      const removed = await tx.profileLink.delete({
        where: { id },
        select: { id: true, label: true },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_LINK",
        target: `Link: ${removed.label}`,
        summary: `Removed profile link ${removed.label}.`,
      });

      return { deleted: true, id: removed.id, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
