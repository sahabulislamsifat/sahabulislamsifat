import { NextRequest, NextResponse } from "next/server";
import { computeEffectiveHasUnpublished } from "@/lib/admin-diff";
import { requireOwnerSession } from "@/lib/auth";
import {
  adminMutationErrorResponse,
  countPendingEntityMutationsInTx,
  getOrInitializeSiteConfigRow,
  readValidatedJson,
} from "@/lib/admin-mutations";
import { db } from "@/lib/db";
import {
  parseSiteConfigPayload,
  siteConfigPatchSchema,
} from "@/lib/validations";

const SECTION_LABELS: Record<string, string> = {
  identity: "Identity",
  seo: "Site & SEO",
  hero: "Home Hero",
  stackLayers: "Home Stack Layers",
  quoteBand: "Quote Band",
  ventures: "Ventures & Leadership",
  globalPresence: "Global Presence & Hubs",
  biography: "Biography & Education",
  bilingualOverrides: "Bilingual (বাংলা)",
  contact: "Contact",
  resumeMeta: "Résumé Meta",
};

export async function GET() {
  try {
    await requireOwnerSession();
    const config = await getOrInitializeSiteConfigRow();

    return NextResponse.json(
      {
        draftRevision: config.draftRevision,
        liveRevision: config.liveRevision,
        hasUnpublished: config.hasUnpublished,
        publishedAt: config.publishedAt.toISOString(),
        draftPayload: config.draftPayload,
        livePayload: config.livePayload,
      },
      { status: 200 }
    );
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, siteConfigPatchSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const patchKeys = Object.keys(parsedBody.data);
    if (patchKeys.length === 0) {
      return NextResponse.json(
        { error: "No site configuration fields provided." },
        { status: 400 }
      );
    }

    const current = await getOrInitializeSiteConfigRow();
    const mergedDraft = parseSiteConfigPayload({
      ...current.draftPayload,
      ...parsedBody.data,
    });

    const targetLabel = patchKeys
      .map((key) => SECTION_LABELS[key] ?? key)
      .join(", ");

    const updated = await db.$transaction(async (tx) => {
      const pendingEntityMutations = await countPendingEntityMutationsInTx(
        tx,
        current.publishedAt
      );
      const nextHasUnpublished = computeEffectiveHasUnpublished(
        mergedDraft,
        current.livePayload,
        pendingEntityMutations
      );

      const savedConfig = await tx.siteConfig.update({
        where: { id: "primary" },
        data: {
          draftPayload: mergedDraft,
          hasUnpublished: nextHasUnpublished,
          draftRevision: { increment: 1 },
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
          action: "SAVE_DRAFT",
          target: targetLabel,
          summary: nextHasUnpublished
            ? `Saved draft revision r${savedConfig.draftRevision} for ${targetLabel}.`
            : `Updated ${targetLabel} matching live r${savedConfig.liveRevision}; auto-synced draft state.`,
        },
      });

      return savedConfig;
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
