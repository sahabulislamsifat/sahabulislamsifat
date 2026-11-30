"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  FileText,
  FolderGit2,
  GitCompare,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Monitor,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { useTheme } from "@/components/providers/theme-provider";
import {
  ADMIN_NAV_GROUPS,
  type AdminWorkspaceIconKey,
} from "@/lib/admin-navigation";
import { ACCENT_OPTIONS } from "@/lib/theme";
import { cn } from "@/lib/utils";

function WorkspaceIcon({
  iconKey,
  active,
}: {
  iconKey: AdminWorkspaceIconKey;
  active: boolean;
}) {
  const cls = cn(
    "size-4 shrink-0",
    active ? "text-accent" : "text-text-muted"
  );
  switch (iconKey) {
    case "overview":
      return <LayoutDashboard className={cls} />;
    case "media":
      return <ImageIcon className={cls} />;
    case "seo":
      return <Globe className={cls} />;
    case "identity":
      return <User className={cls} />;
    case "hero":
      return <Sparkles className={cls} />;
    case "story":
      return <BookOpen className={cls} />;
    case "contact":
      return <Mail className={cls} />;
    case "resume":
      return <FileText className={cls} />;
    case "projects":
      return <FolderGit2 className={cls} />;
    case "experience":
      return <Briefcase className={cls} />;
    case "capabilities":
      return <Layers className={cls} />;
    case "links":
      return <Link2 className={cls} />;
    case "changes":
      return <GitCompare className={cls} />;
    case "activity":
      return <Activity className={cls} />;
  }
}

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  ownerEmail: string;
  signOutAction: () => Promise<void>;
}

function SidebarContents({
  collapsed,
  onToggleCollapse,
  onNavigate,
  ownerEmail,
  signOutAction,
  showMobileClose,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  ownerEmail: string;
  signOutAction: () => Promise<void>;
  showMobileClose?: boolean;
}) {
  const pathname = usePathname();
  const { identity, revision } = useAdminWorkspace();
  const { themeMode, setThemeMode, accent, setAccent } = useTheme();

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden">
      {/* Header */}
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-border-subtle px-3",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <Link
          href="/admin"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-2.5 overflow-hidden",
            collapsed && "justify-center"
          )}
        >
          <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-surface font-mono text-xs font-semibold text-text-primary">
            {identity.monogram}
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-text-primary">
                Control plane
              </div>
              <div className="truncate font-mono text-[10px] text-text-muted">
                {ownerEmail}
              </div>
            </div>
          )}
        </Link>

        {!collapsed && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="hidden size-7 shrink-0 items-center justify-center rounded-sm border border-border-subtle bg-surface text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary lg:inline-flex"
          >
            <PanelLeftClose className="size-3.5" />
          </button>
        )}

        {showMobileClose && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close sidebar drawer"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-sm border border-border-subtle bg-surface text-text-secondary hover:text-text-primary lg:hidden"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {collapsed && onToggleCollapse && (
        <div className="hidden justify-center border-b border-border-subtle py-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="inline-flex size-8 items-center justify-center rounded-sm border border-border-subtle bg-surface text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
          >
            <PanelLeftOpen className="size-3.5" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav
        aria-label="Control Plane Workspaces"
        className="flex-1 space-y-4 overflow-y-auto px-2.5 py-4"
      >
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.group} className="space-y-1">
            {!collapsed && (
              <div className="px-2 pb-1 font-mono text-[10px] font-medium tracking-[0.14em] text-text-muted uppercase">
                {group.group}
              </div>
            )}

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-sm border px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                      collapsed && "justify-center px-2 py-2",
                      isActive
                        ? "border-accent/40 bg-accent-soft text-text-primary"
                        : "border-transparent text-text-secondary hover:border-border-subtle hover:bg-surface-hover hover:text-text-primary"
                    )}
                  >
                    <WorkspaceIcon iconKey={item.iconKey} active={isActive} />
                    {!collapsed && (
                      <span className="flex-1 truncate">{item.label}</span>
                    )}
                    {!collapsed &&
                      item.href === "/admin/changes" &&
                      revision.hasUnpublished && (
                        <span
                          aria-label="Unpublished changes pending"
                          className="size-1.5 shrink-0 rounded-full bg-amber-500"
                        />
                      )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Controls */}
      <div className="shrink-0 space-y-2.5 border-t border-border-subtle p-2.5">
        {!collapsed ? (
          <div className="space-y-2 rounded-sm border border-border-subtle bg-surface/70 p-2">
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: "light", label: "Light", Icon: Sun },
                  { id: "dark", label: "Dark", Icon: Moon },
                  { id: "auto", label: "Auto", Icon: Monitor },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = themeMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setThemeMode(id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex items-center justify-center gap-1 rounded-sm px-1.5 py-1 text-[11px] font-medium transition-colors",
                      active
                        ? "bg-accent-soft text-text-primary"
                        : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    <Icon className="size-3" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-1 px-1 pt-0.5">
              <span className="font-mono text-[10px] text-text-muted uppercase">
                Accent
              </span>
              <div className="flex items-center gap-1.5">
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAccent(opt.id)}
                    aria-label={`Use ${opt.label} accent`}
                    aria-pressed={accent === opt.id}
                    style={{ backgroundColor: opt.swatch }}
                    className={cn(
                      "size-3 rounded-full transition-transform",
                      accent === opt.id
                        ? "scale-125 ring-2 ring-text-primary ring-offset-1 ring-offset-surface"
                        : "opacity-75 hover:opacity-100"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              setThemeMode(themeMode === "dark" ? "light" : "dark")
            }
            aria-label="Toggle Light/Dark theme"
            className="mx-auto flex size-9 items-center justify-center rounded-sm border border-border-subtle bg-surface text-text-secondary hover:text-text-primary"
          >
            {themeMode === "light" ? (
              <Sun className="size-3.5" />
            ) : (
              <Moon className="size-3.5" />
            )}
          </button>
        )}

        <div
          className={cn(
            "flex gap-1.5",
            collapsed ? "flex-col items-center" : "items-center justify-between"
          )}
        >
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title="Live site"
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-[11px] text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary",
              !collapsed && "flex-1"
            )}
          >
            <ArrowUpRight className="size-3.5 text-accent" />
            {!collapsed && <span>Live site</span>}
          </a>

          <form action={signOutAction} className={!collapsed ? "flex-1" : ""}>
            <button
              type="submit"
              title="Sign out"
              className={cn(
                "inline-flex w-full items-center justify-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-[11px] text-text-secondary transition-colors hover:border-destructive/40 hover:text-destructive"
              )}
            >
              <LogOut className="size-3.5" />
              {!collapsed && <span>Sign out</span>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  ownerEmail,
  signOutAction,
}: AdminSidebarProps) {
  return (
    <>
      {/* Desktop Sticky Sidebar (248px expanded / 64px rail collapsed) */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border-subtle backdrop-blur-xl transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen",
          collapsed ? "w-16" : "w-[248px]"
        )}
        style={{ backgroundColor: "var(--admin-sidebar-bg)" }}
      >
        <SidebarContents
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          ownerEmail={ownerEmail}
          signOutAction={signOutAction}
        />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />
          <aside
            className="relative z-10 flex h-full w-[264px] max-w-[85vw] flex-col border-r border-border-strong backdrop-blur-xl"
            style={{ backgroundColor: "var(--admin-sidebar-bg)" }}
          >
            <SidebarContents
              collapsed={false}
              onNavigate={onCloseMobile}
              ownerEmail={ownerEmail}
              signOutAction={signOutAction}
              showMobileClose
            />
          </aside>
        </div>
      )}
    </>
  );
}
