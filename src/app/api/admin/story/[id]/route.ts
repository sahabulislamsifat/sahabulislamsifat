import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { storyChapterPatchSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, storyChapterPatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const { id } = await context.params;
    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const chapter = await tx.storyChapter.update({
        where: { id },
        data: {
          ...(input.chapterNumber !== undefined
            ? { chapterNumber: input.chapterNumber }
            : {}),
          ...(input.eyebrow !== undefined ? { eyebrow: input.eyebrow } : {}),
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.bodyMd !== undefined ? { bodyMd: input.bodyMd } : {}),
          ...(input.takeawayLabel !== undefined
            ? { takeawayLabel: input.takeawayLabel }
            : {}),
          ...(input.takeawayQuote !== undefined
            ? { takeawayQuote: input.takeawayQuote }
            : {}),
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "UPDATE_STORY",
        target: `Story Chapter 0${chapter.chapterNumber}`,
        summary: `Updated story chapter "${chapter.title}".`,
      });

      return { chapter, revision };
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
      const removed = await tx.storyChapter.delete({
        where: { id },
        select: { id: true, chapterNumber: true, title: true },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "DELETE_STORY",
        target: `Story Chapter 0${removed.chapterNumber}`,
        summary: `Deleted story chapter "${removed.title}".`,
      });

      return { deleted: true, id: removed.id, revision };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
