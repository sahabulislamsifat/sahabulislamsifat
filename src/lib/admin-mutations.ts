import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import type { z } from "zod";
import { ownerAuthErrorResponse } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseSiteConfigPayload, type SiteConfigPayload } from "@/lib/validations";
import { VERIFIED_SITE_CONFIG } from "@/lib/verified-baseline";

export interface ParsedRequestResult<T> {
  ok: true;
  data: T;
}

export interface ParsedRequestError {
  ok: false;
  response: NextResponse;
}

export async function readValidatedJson<TSchema extends z.ZodTypeAny>(
  request: NextRequest,
  schema: TSchema
): Promise<ParsedRequestResult<z.infer<TSchema>> | ParsedRequestError> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      ),
    };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Validation failed.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: parsed.data };
}

export const PENDING_ENTITY_MUTATION_ACTIONS = [
  "CREATE_PROJECT",
  "UPDATE_PROJECT",
  "DELETE_PROJECT",
  "CREATE_EXPERIENCE",
  "UPDATE_EXPERIENCE",
  "DELETE_EXPERIENCE",
  "CREATE_CAPABILITY",
  "UPDATE_CAPABILITY",
  "DELETE_CAPABILITY",
  "CREATE_SKILL_TRACK",
  "UPDATE_SKILL_TRACK",
  "DELETE_SKILL_TRACK",
  "CREATE_CERTIFICATE",
  "UPDATE_CERTIFICATE",
  "DELETE_CERTIFICATE",
  "CREATE_STORY",
  "UPDATE_STORY",
  "CREATE_NOW",
  "UPDATE_NOW",
  "DELETE_NOW",
  "CREATE_NOTE",
  "UPDATE_NOTE",
  "DELETE_NOTE",
  "CREATE_LINK",
  "UPDATE_LINK",
  "DELETE_LINK",
  "CREATE_VIDEO",
  "UPDATE_VIDEO",
  "DELETE_VIDEO",
] as const;

export async function countPendingEntityMutationsInTx(
  tx: Prisma.TransactionClient,
  publishedAt: Date
): Promise<number> {
  return tx.activityLog.count({
    where: {
      createdAt: { gt: publishedAt },
      action: { in: [...PENDING_ENTITY_MUTATION_ACTIONS] },
    },
  });
}

export interface DraftAuditMetadata {
  action: string;
  target: string;
  summary: string;
}

/**
 * Mark SiteConfig as having unpublished draft revisions and record an ActivityLog entry
 * inside the caller's Prisma transaction. Never touches SiteConfig.livePayload or public cache.
 */
export async function recordDraftMutationInTx(
  tx: Prisma.TransactionClient,
  meta: DraftAuditMetadata
): Promise<{ draftRevision: number; liveRevision: number; hasUnpublished: boolean }> {
  const existing = await tx.siteConfig.findUnique({
    where: { id: "primary" },
    select: { id: true },
  });

  const config = existing
    ? await tx.siteConfig.update({
        where: { id: "primary" },
        data: {
          hasUnpublished: true,
          draftRevision: { increment: 1 },
        },
        select: {
          draftRevision: true,
          liveRevision: true,
          hasUnpublished: true,
        },
      })
    : await tx.siteConfig.create({
        data: {
          id: "primary",
          draftRevision: 2,
          liveRevision: 1,
          hasUnpublished: true,
          draftPayload: VERIFIED_SITE_CONFIG,
          livePayload: VERIFIED_SITE_CONFIG,
        },
        select: {
          draftRevision: true,
          liveRevision: true,
          hasUnpublished: true,
        },
      });

  await tx.activityLog.create({
    data: {
      action: meta.action,
      target: meta.target,
      summary: meta.summary,
    },
  });

  return config;
}

export async function getOrInitializeSiteConfigRow(): Promise<{
  id: string;
  draftRevision: number;
  liveRevision: number;
  hasUnpublished: boolean;
  draftPayload: SiteConfigPayload;
  livePayload: SiteConfigPayload;
  publishedAt: Date;
  updatedAt: Date;
}> {
  const row = await db.siteConfig.findUnique({
    where: { id: "primary" },
  });

  if (!row) {
    const created = await db.siteConfig.create({
      data: {
        id: "primary",
        draftRevision: 1,
        liveRevision: 1,
        hasUnpublished: false,
        draftPayload: VERIFIED_SITE_CONFIG,
        livePayload: VERIFIED_SITE_CONFIG,
      },
    });
    return {
      ...created,
      draftPayload: parseSiteConfigPayload(created.draftPayload),
      livePayload: parseSiteConfigPayload(created.livePayload),
    };
  }

  return {
    ...row,
    draftPayload: parseSiteConfigPayload(row.draftPayload),
    livePayload: parseSiteConfigPayload(row.livePayload),
  };
}

export function adminMutationErrorResponse(error: unknown): NextResponse {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
  ) {
    const code = (error as { code: string }).code;
    if (code === "P2025") {
      return NextResponse.json(
        { error: "Requested record was not found.", code: "NOT_FOUND" },
        { status: 404 }
      );
    }
    if (code === "P2002") {
      return NextResponse.json(
        {
          error: "A record with this unique identifier already exists.",
          code: "CONFLICT",
        },
        { status: 409 }
      );
    }
  }

  return ownerAuthErrorResponse(error);
}
