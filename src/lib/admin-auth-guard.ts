import { redirect } from "next/navigation";
import { getAdminPageSession } from "@/lib/auth";

export interface AuthenticatedAdminContext {
  email: string;
  totpEnabled: boolean;
}

/**
 * Enforce owner authentication server-side inside every protected /admin page
 * and inside src/app/admin/(dashboard)/layout.tsx.
 */
export async function requireAdminPageSession(): Promise<AuthenticatedAdminContext> {
  const sessionState = await getAdminPageSession();

  if (sessionState.status === "unauthenticated") {
    redirect("/admin/login");
  }
  if (sessionState.status === "totp_required") {
    redirect("/admin/login?step=totp");
  }
  if (sessionState.status === "forbidden") {
    redirect("/admin/login?error=AccessDenied");
  }

  return {
    email: sessionState.email,
    totpEnabled: sessionState.totpEnabled,
  };
}
