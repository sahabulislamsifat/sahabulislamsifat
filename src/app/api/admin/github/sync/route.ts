import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { adminMutationErrorResponse } from "@/lib/admin-mutations";
import { requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  fetchGitHubSnapshotUncached,
  GITHUB_USERNAME,
} from "@/lib/github";

export async function POST() {
  try {
    await requireOwnerSession();

    const snapshot = await fetchGitHubSnapshotUncached();

    revalidateTag("github-sync", { expire: 0 });
    revalidatePath("/links");
    revalidatePath("/now");
    revalidatePath("/work");
    revalidatePath("/admin/telemetry");

    try {
      await db.activityLog.create({
        data: {
          action: "SYNC_GITHUB",
          target: `@${GITHUB_USERNAME}`,
          summary:
            snapshot.status === "live"
              ? `Synced GitHub telemetry (${snapshot.publicRepos} public repos, ${snapshot.followers} followers).`
              : snapshot.status === "cached_fallback"
                ? `GitHub sync used saved snapshot (${snapshot.fallbackReason ?? "unavailable"}).`
                : `GitHub sync unavailable (${snapshot.fallbackReason ?? "unavailable"}).`,
        },
      });
    } catch {
      // Activity log persistence is non-fatal for GitHub sync.
    }

    return NextResponse.json(
      { synced: snapshot.status === "live", snapshot },
      { status: snapshot.status === "unavailable" ? 503 : 200 }
    );
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
