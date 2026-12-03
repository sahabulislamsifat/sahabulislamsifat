import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { experiencePatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, experiencePatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const experience = await tx.experience.update({
        where: { id },
        data: {
          ...(input.organization !== undefined
            ? { organization: input.organization }
            : {}),
          ...(input.organizationBn !== undefined
            ? { organizationBn: normalizeOptionalBn(input.organizationBn) }
            : {}),
          ...(input.role !== undefined ? { role: input.role } : {}),
          ...(input.roleBn !== undefined
            ? { roleBn: normalizeOptionalBn(input.roleBn) }
            : {}),
          ...(input.location !== undefined ? { location: input.location } : {}),
          ...(input.locationBn !== undefined
            ? { locationBn: normalizeOptionalBn(input.locationBn) }
            : {}),
          ...(input.periodLabel !== undefined
            ? { periodLabel: input.periodLabel }
            : {}),
          ...(input.periodLabelBn !== undefined
            ? { periodLabelBn: normalizeOptionalBn(input.periodLabelBn) }
            : {}),
          ...(input.summary !== undefined ? { summary: input.summary } : {}),
          ...(input.summaryBn !== undefined
            ? { summaryBn: normalizeOptionalBn(input.summaryBn) }
            : {}),
          ...(input.highlights !== undefined
            ? { highlights: input.highlights }
            : {}),
          ...(input.highlightsBn !== undefined
            ? { highlightsBn: input.highlightsBn }
            : {}),
          ...(input.techStack !== undefined
            ? { techStack: input.techStack }
            : {}),
          ...(input.layersTouched !== undefined
            ? { layersTouched: input.layersTouched }
            : {}),
          ...(input.isCurrent !== undefined
            ? { isCurrent: input.isCurrent }
            : {}),
          ...(input.showOnResume !== undefined
            ? { showOnResume: input.showOnResume }
            : {}),
          ...(input.sortOrder !== undefined
            ? { sortOrder: input.sortOrder }
            : {}),
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_EXPERIENCE",
        target: `Experience: ${experience.organization}`,
        summary: `Updated role ${experience.role} (${experience.periodLabel}).`,
      });

      return { experience, revision };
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
      const removed = await tx.experience.delete({
        where: { id },
        select: { id: true, organization: true },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_EXPERIENCE",
        target: `Experience: ${removed.organization}`,
        summary: `Removed experience entry for ${removed.organization}.`,
      });

      return { deleted: true, id: removed.id, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
