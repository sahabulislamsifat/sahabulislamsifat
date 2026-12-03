import { NextRequest, NextResponse } from "next/server";
import { getAdminTelemetryData } from "@/lib/admin-data";
import { adminMutationErrorResponse } from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { trafficRangeSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireOwnerSession();

    const rawRange = request.nextUrl.searchParams.get("range") ?? "7d";
    const parsedRange = trafficRangeSchema.safeParse(rawRange);
    if (!parsedRange.success) {
      return NextResponse.json(
        { error: "Invalid range. Use 24h, 7d, or 30d." },
        { status: 400 }
      );
    }

    const telemetry = await getAdminTelemetryData(parsedRange.data);
    return NextResponse.json(telemetry, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
