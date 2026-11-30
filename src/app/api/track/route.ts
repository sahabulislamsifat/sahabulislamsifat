import { NextRequest, NextResponse } from "next/server";
import { db, isDatabaseConfigured } from "@/lib/db";
import {
  createWindowRateLimiter,
  hashEphemeralIdentifier,
} from "@/lib/rate-limit";
import {
  detectTrackDevice,
  isBotUserAgent,
  normalizeReferrerHost,
  normalizeTrackPath,
} from "@/lib/telemetry";
import { trackPageViewSchema } from "@/lib/validations";

const MAX_PAYLOAD_CHARS = 2048;
const allowTrackBurst = createWindowRateLimiter({
  windowMs: 60_000,
  maxRequests: 60,
});

function noStoreJson(
  payload: Record<string, unknown>,
  status: number
): NextResponse {
  return NextResponse.json(payload, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: NextRequest) {
  const userAgent = request.headers.get("user-agent");
  if (isBotUserAgent(userAgent)) {
    return noStoreJson({ recorded: false, reason: "bot" }, 202);
  }

  const transientSourceHint =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    userAgent ||
    "anonymous";
  const rateLimitKey = hashEphemeralIdentifier(transientSourceHint);

  if (!allowTrackBurst(rateLimitKey)) {
    return noStoreJson(
      { recorded: false, error: "Rate limit exceeded." },
      429
    );
  }

  let rawText = "";
  try {
    rawText = await request.text();
  } catch {
    return noStoreJson(
      { recorded: false, error: "Unable to read request body." },
      400
    );
  }

  if (!rawText || rawText.length > MAX_PAYLOAD_CHARS) {
    return noStoreJson(
      { recorded: false, error: "Invalid or oversized telemetry payload." },
      400
    );
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(rawText);
  } catch {
    return noStoreJson(
      { recorded: false, error: "Invalid JSON telemetry payload." },
      400
    );
  }

  const parsed = trackPageViewSchema.safeParse(rawJson);
  if (!parsed.success) {
    return noStoreJson(
      {
        recorded: false,
        error: parsed.error.issues[0]?.message ?? "Invalid telemetry payload.",
      },
      400
    );
  }

  const normalizedPath = normalizeTrackPath(parsed.data.path);
  if (!normalizedPath) {
    return noStoreJson(
      { recorded: false, error: "Restricted or invalid route path." },
      400
    );
  }

  const referrerHost = normalizeReferrerHost(
    parsed.data.referrer,
    request.headers.get("host")
  );
  const device = parsed.data.device ?? detectTrackDevice(0, userAgent);

  if (!isDatabaseConfigured()) {
    return noStoreJson({ recorded: false, reason: "offline" }, 202);
  }

  try {
    await db.pageView.create({
      data: {
        path: normalizedPath,
        referrer: referrerHost,
        device,
      },
    });
    return noStoreJson({ recorded: true }, 201);
  } catch {
    return noStoreJson({ recorded: false, reason: "unavailable" }, 202);
  }
}
