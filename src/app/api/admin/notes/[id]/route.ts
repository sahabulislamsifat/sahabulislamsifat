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
import { fieldNotePatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, fieldNotePatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;

    const result = await db.$transaction(async (tx) => {
      const existing = await tx.fieldNote.findUnique({
        where: { id },
        select: { id: true, slug: true, isPublished: true, publishedAt: true },
      });

      if (!existing) {
        return null;
      }

      const willBePublished = input.isPublished ?? existing.isPublished;
      let nextPublishedAt: Date | null | undefined;
      if (willBePublished) {
        nextPublishedAt = resolveFieldNotePublishedAt(
          true,
          input.publishedAt,
          existing.publishedAt
        );
      } else if (input.publishedAt !== undefined || input.isPublished === false) {
        nextPublishedAt = resolveFieldNotePublishedAt(
          false,
          input.isPublished === false && input.publishedAt === undefined
            ? null
            : input.publishedAt,
          existing.publishedAt
        );
      }

      const note = await tx.fieldNote.update({
        where: { id },
        data: {
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.titleBn !== undefined
            ? { titleBn: normalizeOptionalBn(input.titleBn) }
            : {}),
          ...(input.summary !== undefined ? { summary: input.summary } : {}),
          ...(input.summaryBn !== undefined
            ? { summaryBn: normalizeOptionalBn(input.summaryBn) }
            : {}),
          ...(input.bodyMd !== undefined ? { bodyMd: input.bodyMd } : {}),
          ...(input.bodyMdBn !== undefined
            ? { bodyMdBn: normalizeOptionalBn(input.bodyMdBn) }
            : {}),
          ...(input.coverImageUrl !== undefined
            ? { coverImageUrl: input.coverImageUrl }
            : {}),
          ...(input.tags !== undefined ? { tags: input.tags } : {}),
          ...(input.isPublished !== undefined
            ? { isPublished: input.isPublished }
            : {}),
          ...(nextPublishedAt !== undefined
            ? { publishedAt: nextPublishedAt }
            : {}),
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_NOTE",
        target: `Note: ${note.title}`,
        summary: `Updated field note ${note.title} (pending publish).`,
      });

      return { note, revision, previousSlug: existing.slug };
    });

    if (!result) {
      return NextResponse.json(
        { error: "Field note not found." },
        { status: 404 }
      );
    }

    revalidatePortfolioCache([], [result.previousSlug, result.note.slug]);
    return NextResponse.json(
      { note: result.note, revision: result.revision },
      { status: 200 }
    );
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
      const deleted = await tx.fieldNote.delete({
        where: { id },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_NOTE",
        target: `Note: ${deleted.title}`,
        summary: `Deleted field note ${deleted.title} (/notes/${deleted.slug}).`,
      });

      return {
        response: { deleted: true, id: deleted.id, revision },
        deletedSlug: deleted.slug,
      };
    });

    revalidatePortfolioCache([], [result.deletedSlug]);
    return NextResponse.json(result.response, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
