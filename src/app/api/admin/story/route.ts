import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeOptionalBn } from "@/lib/i18n/localize";
import { storyChapterSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const chapters = await db.storyChapter.findMany({
      orderBy: { chapterNumber: "asc" },
    });
    return NextResponse.json({ chapters }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, storyChapterSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const chapter = await tx.storyChapter.create({
        data: {
          chapterNumber: input.chapterNumber,
          eyebrow: input.eyebrow,
          eyebrowBn: normalizeOptionalBn(input.eyebrowBn),
          title: input.title,
          titleBn: normalizeOptionalBn(input.titleBn),
          bodyMd: input.bodyMd,
          bodyMdBn: normalizeOptionalBn(input.bodyMdBn),
          takeawayLabel: input.takeawayLabel,
          takeawayLabelBn: normalizeOptionalBn(input.takeawayLabelBn),
          takeawayQuote: input.takeawayQuote,
          takeawayQuoteBn: normalizeOptionalBn(input.takeawayQuoteBn),
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_STORY",
        target: `Story Chapter 0${chapter.chapterNumber}`,
        summary: `Created chapter "${chapter.title}" (pending publish).`,
      });

      return { chapter, revision };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
