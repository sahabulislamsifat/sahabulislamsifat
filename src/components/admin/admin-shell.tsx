"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AdminCommandPalette } from "@/components/admin/admin-command-palette";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminToastRegion } from "@/components/admin/admin-toast";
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
  const pathname = usePathname();
  const mainRef = React.useRef<HTMLElement>(null);
  const { canSave, dismissToast, isDirty, toasts, triggerSave } =
    useAdminWorkspace();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = React.useState(false);

  React.useLayoutEffect(() => {
    const resetScroll = () => {
      const scrollOptions: ScrollToOptions = {
        top: 0,
        left: 0,
        behavior: "instant",
      };
      mainRef.current?.scrollTo(scrollOptions);
      (document.scrollingElement as HTMLElement | null)?.scrollTo(scrollOptions);
      document.documentElement.scrollTo(scrollOptions);
      document.body.scrollTo(scrollOptions);
      window.scrollTo(scrollOptions);
    };

    resetScroll();
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(resetScroll);
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [pathname]);

  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        setQuickSearchOpen((prev) => !prev);
      } else if ((event.metaKey || event.ctrlKey) && key === "\\") {
        event.preventDefault();
        setSidebarCollapsed((prev) => !prev);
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
    <div className="cms-root cms-layout flex min-h-dvh overflow-hidden text-foreground lg:h-dvh lg:min-h-0 lg:overflow-hidden max-lg:h-auto max-lg:overflow-visible">
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        ownerEmail={ownerEmail}
        signOutAction={signOutAction}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:h-full lg:overflow-hidden">
        <TopPublishBar
          onOpenMobileSidebar={() => setMobileDrawerOpen(true)}
          onOpenQuickSearch={() => setQuickSearchOpen(true)}
        />

        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="admin-scroll relative z-0 mx-auto min-h-0 w-full min-w-0 max-w-[1160px] flex-1 overflow-x-clip overflow-y-auto px-4 pt-6 pb-20 sm:px-6 sm:pt-8 lg:px-8 max-lg:overflow-y-visible"
        >
          {children}
        </main>
      </div>

      <AdminCommandPalette
        open={quickSearchOpen}
        onOpenChange={setQuickSearchOpen}
      />
      <AdminToastRegion toasts={toasts} onDismiss={(id) => dismissToast(id)} />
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
