import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { capabilityPatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, capabilityPatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const capability = await tx.capability.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.nameBn !== undefined
            ? { nameBn: normalizeOptionalBn(input.nameBn) }
            : {}),
          ...(input.tier !== undefined ? { tier: input.tier } : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.categoryBn !== undefined
            ? { categoryBn: normalizeOptionalBn(input.categoryBn) }
            : {}),
          ...(input.summary !== undefined
            ? { summary: normalizeOptionalBn(input.summary) }
            : {}),
          ...(input.summaryBn !== undefined
            ? { summaryBn: normalizeOptionalBn(input.summaryBn) }
            : {}),
          ...(input.deliverables !== undefined
            ? { deliverables: input.deliverables }
            : {}),
          ...(input.deliverablesBn !== undefined
            ? { deliverablesBn: input.deliverablesBn }
            : {}),
          ...(input.sortOrder !== undefined
            ? { sortOrder: input.sortOrder }
            : {}),
          ...(input.trackId !== undefined ? { trackId: input.trackId } : {}),
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_CAPABILITY",
        target: `Capability: ${capability.name}`,
        summary: `Updated capability ${capability.name}.`,
      });

      return { capability, revision };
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
      const removed = await tx.capability.delete({
        where: { id },
        select: { id: true, name: true },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_CAPABILITY",
        target: `Capability: ${removed.name}`,
        summary: `Removed capability ${removed.name}.`,
      });

      return { deleted: true, id: removed.id, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
