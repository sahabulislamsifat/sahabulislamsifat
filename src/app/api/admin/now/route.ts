import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { nowEntrySchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const entries = await db.nowEntry.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });
    return NextResponse.json({ entries }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, nowEntrySchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const entry = await tx.nowEntry.create({
        data: {
          bucket: input.bucket,
          title: input.title,
          titleBn: normalizeOptionalBn(input.titleBn),
          detail: input.detail,
          detailBn: normalizeOptionalBn(input.detailBn),
          sortOrder: input.sortOrder,
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_NOW",
        target: `Now: ${entry.bucket}`,
        summary: `Added /now entry "${entry.title}".`,
      });

      return { entry, revision };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
