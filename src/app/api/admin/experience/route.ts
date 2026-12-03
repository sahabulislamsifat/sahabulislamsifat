import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { experienceSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const experiences = await db.experience.findMany({
      orderBy: [{ sortOrder: "asc" }, { organization: "asc" }],
    });
    return NextResponse.json({ experiences }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, experienceSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const experience = await tx.experience.create({
        data: {
          organization: input.organization,
          organizationBn: normalizeOptionalBn(input.organizationBn),
          role: input.role,
          roleBn: normalizeOptionalBn(input.roleBn),
          location: input.location ?? null,
          locationBn: normalizeOptionalBn(input.locationBn),
          periodLabel: input.periodLabel,
          periodLabelBn: normalizeOptionalBn(input.periodLabelBn),
          summary: input.summary,
          summaryBn: normalizeOptionalBn(input.summaryBn),
          highlights: input.highlights,
          highlightsBn: input.highlightsBn ?? [],
          techStack: input.techStack,
          layersTouched: input.layersTouched,
          isCurrent: input.isCurrent,
          showOnResume: input.showOnResume,
          sortOrder: input.sortOrder,
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_EXPERIENCE",
        target: `Experience: ${experience.organization}`,
        summary: `Added experience role ${experience.role} (${experience.periodLabel}).`,
      });

      return { experience, revision };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
