import { redirect } from "next/navigation";
import { LoginPanel } from "@/components/admin/login-panel";
import { getAdminPageSession, signIn } from "@/lib/auth";
import { isAuthConfigured } from "@/lib/auth.config";
import { isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  const params = await searchParams;
  const sessionState = await getAdminPageSession();

  if (sessionState.status === "authenticated") {
    redirect("/admin");
  }

  const step =
    sessionState.status === "totp_required" || params.step === "totp"
      ? "totp"
      : "oauth";

  const errorCode =
    typeof params.error === "string" ? params.error : undefined;

  async function handleGoogleSignIn() {
    "use server";
    await signIn("google", { redirectTo: "/admin" });
  }

  return (
    <LoginPanel
      step={step}
      email={
        sessionState.status === "totp_required"
          ? sessionState.email
          : undefined
      }
      authConfigured={isAuthConfigured()}
      dbConfigured={isDatabaseConfigured()}
      errorCode={errorCode}
      signInAction={handleGoogleSignIn}
    />
  );
}
