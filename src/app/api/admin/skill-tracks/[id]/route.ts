import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { skillTrackPatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, skillTrackPatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const skillTrack = await tx.skillTrack.update({
        where: { id },
        data: {
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.nameBn !== undefined ? { nameBn: input.nameBn } : {}),
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.descriptionBn !== undefined
            ? { descriptionBn: input.descriptionBn }
            : {}),
          ...(input.iconKey !== undefined ? { iconKey: input.iconKey } : {}),
          ...(input.sortOrder !== undefined
            ? { sortOrder: input.sortOrder }
            : {}),
          ...(input.isVisible !== undefined
            ? { isVisible: input.isVisible }
            : {}),
        },
        include: {
          _count: { select: { capabilities: true } },
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_SKILL_TRACK",
        target: `SkillTrack: ${skillTrack.name}`,
        summary: `Updated skill track ${skillTrack.name}.`,
      });

      return { skillTrack, revision };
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
      const removed = await tx.skillTrack.delete({
        where: { id },
        select: { id: true, name: true },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_SKILL_TRACK",
        target: `SkillTrack: ${removed.name}`,
        summary: `Removed skill track ${removed.name}.`,
      });

      return { deleted: true, id: removed.id, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
