import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { profileLinkSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const links = await db.profileLink.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
    });
    return NextResponse.json({ links }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, profileLinkSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const link = await tx.profileLink.create({
        data: {
          label: input.label,
          labelBn: normalizeOptionalBn(input.labelBn),
          handle: input.handle,
          description: input.description,
          descriptionBn: normalizeOptionalBn(input.descriptionBn),
          url: input.url,
          category: input.category,
          iconKey: input.iconKey,
          featured: input.featured,
          sortOrder: input.sortOrder,
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_LINK",
        target: `Link: ${link.label}`,
        summary: `Added profile link ${link.label} (${link.handle}).`,
      });

      return { link, revision };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
