import { NextRequest, NextResponse } from "next/server";
import {
  adminMutationErrorResponse,
  readValidatedJson,
  recordDraftMutationInTx,
} from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { skillTrackSchema } from "@/lib/validations";

export async function GET() {
  try {
    await requireOwnerSession();
    const skillTracks = await db.skillTrack.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { capabilities: true } },
      },
    });
    return NextResponse.json({ skillTracks }, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, skillTrackSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const input = parsedBody.data;
    const result = await db.$transaction(async (tx) => {
      const skillTrack = await tx.skillTrack.create({
        data: {
          slug: input.slug,
          name: input.name,
          nameBn: input.nameBn ?? null,
          description: input.description,
          descriptionBn: input.descriptionBn ?? null,
          iconKey: input.iconKey,
          sortOrder: input.sortOrder,
          isVisible: input.isVisible,
        },
        include: {
          _count: { select: { capabilities: true } },
        },
      });

      const revision = await recordDraftMutationInTx(tx, {
        action: "CREATE_SKILL_TRACK",
        target: `SkillTrack: ${skillTrack.name}`,
        summary: `Added skill track ${skillTrack.name}.`,
      });

      return { skillTrack, revision };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
