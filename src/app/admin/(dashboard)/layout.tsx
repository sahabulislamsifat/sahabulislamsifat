import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getAdminShellSnapshot } from "@/lib/admin-data";
import { signOut } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const owner = await requireAdminPageSession();
  const snapshot = await getAdminShellSnapshot();

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  return (
    <AdminShell
      initialSnapshot={snapshot}
      ownerEmail={owner.email}
      signOutAction={handleSignOut}
    >
      {children}
    </AdminShell>
  );
}
