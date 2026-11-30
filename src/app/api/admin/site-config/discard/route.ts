import { NextResponse } from "next/server";
import { requireOwnerSession } from "@/lib/auth";
import {
  adminMutationErrorResponse,
  getOrInitializeSiteConfigRow,
} from "@/lib/admin-mutations";
import { db } from "@/lib/db";

export async function POST() {
  try {
    await requireOwnerSession();
    const current = await getOrInitializeSiteConfigRow();

    const updated = await db.$transaction(async (tx) => {
      const saved = await tx.siteConfig.update({
        where: { id: "primary" },
        data: {
          draftPayload: current.livePayload,
          hasUnpublished: false,
        },
        select: {
          draftRevision: true,
          liveRevision: true,
          hasUnpublished: true,
          publishedAt: true,
        },
      });

      await tx.activityLog.create({
        data: {
          action: "DISCARD_DRAFT",
          target: "SiteConfig",
          summary: `Reset SiteConfig draft payload back to live r${saved.liveRevision}.`,
        },
      });

      return saved;
    });

    return NextResponse.json(
      {
        draftRevision: updated.draftRevision,
        liveRevision: updated.liveRevision,
        hasUnpublished: updated.hasUnpublished,
        publishedAt: updated.publishedAt.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
