import { NextResponse } from "next/server";
import { requireOwnerSession } from "@/lib/auth";
import {
  adminMutationErrorResponse,
  getOrInitializeSiteConfigRow,
} from "@/lib/admin-mutations";
import { db } from "@/lib/db";
import { revalidatePortfolioCache } from "@/lib/portfolio-data";

export async function POST() {
  try {
    await requireOwnerSession();
    const current = await getOrInitializeSiteConfigRow();

    const { published, slugs } = await db.$transaction(async (tx) => {
      const updatedConfig = await tx.siteConfig.update({
        where: { id: "primary" },
        data: {
          livePayload: current.draftPayload,
          liveRevision: { increment: 1 },
          hasUnpublished: false,
          publishedAt: new Date(),
        },
        select: {
          draftRevision: true,
          liveRevision: true,
          hasUnpublished: true,
          publishedAt: true,
        },
      });

      const projects = await tx.project.findMany({
        select: { slug: true },
      });

      await tx.activityLog.create({
        data: {
          action: "PUBLISH_LIVE",
          target: `Release r${updatedConfig.liveRevision}`,
          summary: `Promoted draft r${updatedConfig.draftRevision} to live revision r${updatedConfig.liveRevision} and purged public cache.`,
        },
      });

      return {
        published: updatedConfig,
        slugs: projects.map((p) => p.slug),
      };
    });

    revalidatePortfolioCache(slugs);

    return NextResponse.json(
      {
        published: true,
        draftRevision: published.draftRevision,
        liveRevision: published.liveRevision,
        hasUnpublished: published.hasUnpublished,
        publishedAt: published.publishedAt.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
