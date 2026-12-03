import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeEffectiveHasUnpublished } from "@/lib/admin-diff";
import { requireOwnerSession } from "@/lib/auth";
import {
  adminMutationErrorResponse,
  countPendingEntityMutationsInTx,
  getOrInitializeSiteConfigRow,
} from "@/lib/admin-mutations";
import { db } from "@/lib/db";
import { parseSiteConfigPayload } from "@/lib/validations";

const discardBodySchema = z
  .object({
    section: z
      .enum([
        "identity",
        "seo",
        "hero",
        "stackLayers",
        "quoteBand",
        "ventures",
        "globalPresence",
        "biography",
        "bilingualOverrides",
        "contact",
        "resumeMeta",
      ])
      .optional(),
  })
  .strict();

export async function POST(request: NextRequest) {
  try {
    await requireOwnerSession();
    const rawText = await request.text();
    let requestedSection: z.infer<typeof discardBodySchema>["section"];

    if (rawText.trim().length > 0) {
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        return NextResponse.json(
          { error: "Invalid JSON request body." },
          { status: 400 }
        );
      }
      const validated = discardBodySchema.safeParse(parsedJson);
      if (!validated.success) {
        return NextResponse.json(
          { error: "Invalid section revert payload." },
          { status: 400 }
        );
      }
      requestedSection = validated.data.section;
    }

    const current = await getOrInitializeSiteConfigRow();
    const nextDraft = requestedSection
      ? parseSiteConfigPayload({
          ...current.draftPayload,
          [requestedSection]: current.livePayload[requestedSection],
        })
      : current.livePayload;

    const updated = await db.$transaction(async (tx) => {
      const pendingEntityMutations = await countPendingEntityMutationsInTx(
        tx,
        current.publishedAt
      );
      const nextHasUnpublished = computeEffectiveHasUnpublished(
        nextDraft,
        current.livePayload,
        pendingEntityMutations
      );

      const saved = await tx.siteConfig.update({
        where: { id: "primary" },
        data: {
          draftPayload: nextDraft,
          hasUnpublished: nextHasUnpublished,
        },
        select: {
          draftRevision: true,
          liveRevision: true,
          hasUnpublished: true,
          publishedAt: true,
          draftPayload: true,
        },
      });

      await tx.activityLog.create({
        data: {
          action: requestedSection ? "REVERT_SECTION" : "DISCARD_DRAFT",
          target: requestedSection ? `SiteConfig:${requestedSection}` : "SiteConfig",
          summary: requestedSection
            ? `Reverted ${requestedSection} draft back to live r${saved.liveRevision}.`
            : `Reset SiteConfig draft payload back to live r${saved.liveRevision}.`,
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
        draftPayload: parseSiteConfigPayload(updated.draftPayload),
      },
      { status: 200 }
    );
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
