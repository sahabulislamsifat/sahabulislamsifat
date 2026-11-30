"use client";

import * as React from "react";
import { AdminCommandPalette } from "@/components/admin/admin-command-palette";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import {
  AdminWorkspaceProvider,
  useAdminWorkspace,
} from "@/components/admin/admin-workspace-context";
import { TopPublishBar } from "@/components/admin/top-publish-bar";
import type { AdminShellSnapshot } from "@/lib/admin-data";

function AdminShellInner({
  ownerEmail,
  signOutAction,
  children,
}: {
  ownerEmail: string;
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  const { canSave, isDirty, triggerSave } = useAdminWorkspace();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = React.useState(false);

  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        setQuickSearchOpen((prev) => !prev);
      } else if ((event.metaKey || event.ctrlKey) && key === "s") {
        if (canSave && isDirty) {
          event.preventDefault();
          void triggerSave();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canSave, isDirty, triggerSave]);

  return (
    <div
      className="flex min-h-screen text-text-primary"
      style={{ backgroundImage: "var(--admin-bg-gradient)" }}
    >
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        ownerEmail={ownerEmail}
        signOutAction={signOutAction}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopPublishBar
          onOpenMobileSidebar={() => setMobileDrawerOpen(true)}
          onOpenQuickSearch={() => setQuickSearchOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-6 pb-16 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <AdminCommandPalette
        open={quickSearchOpen}
        onOpenChange={setQuickSearchOpen}
      />
    </div>
  );
}

export function AdminShell({
  initialSnapshot,
  ownerEmail,
  signOutAction,
  children,
}: {
  initialSnapshot: AdminShellSnapshot;
  ownerEmail: string;
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  return (
    <AdminWorkspaceProvider initialSnapshot={initialSnapshot}>
      <AdminShellInner ownerEmail={ownerEmail} signOutAction={signOutAction}>
        {children}
      </AdminShellInner>
    </AdminWorkspaceProvider>
  );
}
