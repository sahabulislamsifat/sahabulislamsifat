import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { resolveFieldNotePublishedAt } from "@/lib/field-note-publication";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { revalidatePortfolioCache } from "@/lib/portfolio-data";
import { fieldNoteSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const notes = await db.fieldNote.findMany({
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ notes }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, fieldNoteSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const resolvedPublishedAt = resolveFieldNotePublishedAt(
      input.isPublished,
      input.publishedAt
    );

    const result = await db.$transaction(async (tx) => {
      const note = await tx.fieldNote.create({
        data: {
          slug: input.slug,
          title: input.title,
          titleBn: normalizeOptionalBn(input.titleBn),
          summary: input.summary,
          summaryBn: normalizeOptionalBn(input.summaryBn),
          bodyMd: input.bodyMd,
          bodyMdBn: normalizeOptionalBn(input.bodyMdBn),
          coverImageUrl: input.coverImageUrl ?? null,
          tags: input.tags,
          isPublished: input.isPublished,
          publishedAt: resolvedPublishedAt,
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_NOTE",
        target: `Note: ${note.title}`,
        summary: `Added field note ${note.title} (/notes/${note.slug}) pending publish.`,
      });

      return { note, revision };
    });

    revalidatePortfolioCache([], [result.note.slug]);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
