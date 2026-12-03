import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { capabilitySchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const capabilities = await db.capability.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ capabilities }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, capabilitySchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const capability = await tx.capability.create({
        data: {
          name: input.name,
          nameBn: normalizeOptionalBn(input.nameBn),
          tier: input.tier,
          category: input.category,
          categoryBn: normalizeOptionalBn(input.categoryBn),
          summary: normalizeOptionalBn(input.summary),
          summaryBn: normalizeOptionalBn(input.summaryBn),
          deliverables: input.deliverables ?? [],
          deliverablesBn: input.deliverablesBn ?? [],
          sortOrder: input.sortOrder,
          trackId: input.trackId ?? null,
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_CAPABILITY",
        target: `Capability: ${capability.name}`,
        summary: `Added capability ${capability.name} under ${capability.tier}.`,
      });

      return { capability, revision };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
