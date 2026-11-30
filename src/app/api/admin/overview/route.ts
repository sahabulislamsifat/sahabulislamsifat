import { NextRequest, NextResponse } from "next/server";
import { getAdminOverviewData } from "@/lib/admin-data";
import { adminMutationErrorResponse } from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { trafficRangeSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    await requireOwnerSession();

    const rawRange = request.nextUrl.searchParams.get("range") ?? "7d";
    const parsedRange = trafficRangeSchema.safeParse(rawRange);
    if (!parsedRange.success) {
      return NextResponse.json(
        { error: "Invalid overview range. Use 24h, 7d, or 30d." },
        { status: 400 }
      );
    }

    const overview = await getAdminOverviewData(parsedRange.data);
    return NextResponse.json(overview, { status: 200 });
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
