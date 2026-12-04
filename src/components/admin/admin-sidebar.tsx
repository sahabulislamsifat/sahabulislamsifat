"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  ChevronRight,
  FilePenLine,
  FileText,
  FolderGit2,
  GitCompare,
  Globe,
  Image as ImageIcon,
  Languages,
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
  Video,
  X,
} from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { useLocale } from "@/components/providers/locale-provider";
import { useTheme } from "@/components/providers/theme-provider";
import {
  ADMIN_NAV_GROUPS,
  type AdminNavGroupKey,
  type AdminWorkspaceIconKey,
} from "@/lib/admin-navigation";
import { ACCENT_OPTIONS } from "@/lib/theme";
import { cn } from "@/lib/utils";

const COLLAPSIBLE_GROUPS = new Set<AdminNavGroupKey>([
  "command",
  "identity",
  "content",
  "release",
]);

function WorkspaceIcon({
  iconKey,
  active,
}: {
  iconKey: AdminWorkspaceIconKey;
  active: boolean;
}) {
  const cls = cn(
    "size-4 shrink-0 transition-colors",
    active ? "text-primary-text" : "text-muted-foreground"
  );
  switch (iconKey) {
    case "overview":
      return <LayoutDashboard className={cls} />;
    case "telemetry":
      return <BarChart3 className={cls} />;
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
    case "certificates":
      return <Award className={cls} />;
    case "notes":
      return <FilePenLine className={cls} />;
    case "videos":
      return <Video className={cls} />;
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
  const { identity } = useAdminWorkspace();
  const { locale, setLocale, messages } = useLocale();
  const { themeMode, setThemeMode, accent, setAccent } = useTheme();
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>({
    command: true,
    identity: true,
    content: true,
    release: true,
  });
  const [closedOnPath, setClosedOnPath] = React.useState<
    Record<string, string | null>
  >({});

  function toggleGroup(groupKey: AdminNavGroupKey) {
    setOpenGroups((prev) => {
      const next = !prev[groupKey];
      setClosedOnPath((closedPrev) => ({
        ...closedPrev,
        [groupKey]: next ? null : pathname,
      }));
      return { ...prev, [groupKey]: next };
    });
  }

  return (
    <div className="cms-glass flex h-full flex-col overflow-hidden rounded-sm border">
      {/* Identity Header */}
      <div
        className={cn(
          "flex items-center border-b border-line px-3 py-3",
          collapsed ? "justify-center" : "justify-between gap-2"
        )}
      >
        <Link
          href="/admin"
          scroll={false}
          onClick={onNavigate}
          title={ownerEmail}
          className="flex min-w-0 items-center gap-2.5"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-sm border border-primary-line bg-primary-soft font-mono text-xs font-semibold text-primary-text">
            {identity.monogram || "SI"}
          </span>
          {!collapsed ? (
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold tracking-[-0.015em] text-foreground">
                {messages.admin.workspace}
              </div>
            </div>
          ) : null}
        </Link>

        {!collapsed && onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={messages.admin.collapseSidebar}
            className="hidden size-7 shrink-0 items-center justify-center rounded-xs border border-line bg-surface-solid/80 text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground lg:inline-flex"
          >
            <PanelLeftClose className="size-3.5" />
          </button>
        ) : null}

        {showMobileClose ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label={messages.admin.closeSidebar}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm border border-line bg-surface-solid/80 text-muted-foreground hover:text-foreground lg:hidden"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>

      {collapsed && onToggleCollapse ? (
        <div className="hidden justify-center border-b border-line py-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={messages.admin.expandSidebar}
            className="inline-flex size-8 items-center justify-center rounded-sm border border-line bg-surface-solid/80 text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground"
          >
            <PanelLeftOpen className="size-3.5" />
          </button>
        </div>
      ) : null}

      {/* 4-Group Navigation */}
      <nav
        data-slot="admin-workspaces"
        aria-label={locale === "bn" ? "অ্যাডমিন কর্মক্ষেত্র" : "Admin Workspaces"}
        className={cn(
          "cms-rail-scroll admin-scroll min-h-0 flex-1 space-y-2 overflow-y-auto px-2 py-3",
          locale === "bn" && "font-bengali leading-[1.2]"
        )}
      >
        {ADMIN_NAV_GROUPS.map((group) => {
          const foldable = COLLAPSIBLE_GROUPS.has(group.groupKey) && !collapsed;
          const containsActive = group.items.some(
            (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
          );
          const isOpen =
            !foldable ||
            openGroups[group.groupKey] ||
            (containsActive && closedOnPath[group.groupKey] !== pathname);
          const groupTitle = messages.admin.groups[group.groupKey];

          return (
            <div key={group.groupKey} className="space-y-0.5">
              {!collapsed ? (
                foldable ? (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleGroup(group.groupKey)}
                    className="flex w-full min-h-8 items-center justify-between rounded-xs px-2.5 py-1 text-[11px] font-medium leading-[1.2] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span>{groupTitle}</span>
                    <ChevronRight
                      className={cn(
                        "size-3 transition-transform duration-150",
                        isOpen && "rotate-90"
                      )}
                    />
                  </button>
                ) : (
                  <div className="px-2.5 pb-0.5 text-[11px] font-medium text-muted-foreground">
                    {groupTitle}
                  </div>
                )
              ) : null}

              {isOpen ? (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname === item.href ||
                          pathname.startsWith(`${item.href}/`);
                    const itemLabel = messages.admin.nav[item.navKey];

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        scroll={false}
                        onClick={onNavigate}
                        title={collapsed ? itemLabel : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "cms-rail-link flex min-h-8 items-center gap-2.5 rounded-sm border px-2.5 py-1.5 text-[12.5px] leading-[1.2] transition-colors",
                          collapsed && "justify-center px-2 py-1",
                          isActive
                            ? "border-primary-line/70 bg-primary-soft font-medium text-foreground"
                            : "border-transparent text-ink-soft hover:bg-[color-mix(in_srgb,var(--theme-ink)_5%,transparent)] hover:text-foreground"
                        )}
                      >
                        <WorkspaceIcon iconKey={item.iconKey} active={isActive} />
                        {!collapsed ? (
                          <span className="truncate">{itemLabel}</span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>

      {/* Utility Footer: Language Toggle + Theme + Sign Out */}
      <div className="space-y-1.5 border-t border-line px-2.5 py-2">
        {!collapsed ? (
          <div className="space-y-1.5 rounded-sm border border-line bg-(--cms-well) px-2.5 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                <Languages className="size-3" />
                <span>{messages.admin.language}</span>
              </span>
              <div
                data-testid="admin-locale-switcher"
                role="group"
                aria-label={messages.admin.languageAria}
                className="inline-flex items-center rounded-xs border border-line bg-surface-solid/90 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  aria-pressed={locale === "en"}
                  className={cn(
                    "rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors",
                    locale === "en"
                      ? "bg-primary-soft text-primary-text"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("bn")}
                  aria-pressed={locale === "bn"}
                  className={cn(
                    "rounded-xs px-1.5 py-0.5 font-bengali text-[11px] font-semibold transition-colors",
                    locale === "bn"
                      ? "bg-primary-soft text-primary-text"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  বাংলা
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line/60 pt-2">
              <span className="text-[11px] font-medium text-muted-foreground">
                {messages.admin.theme}
              </span>
              <div
                role="group"
                aria-label={messages.admin.themeAria}
                className="flex items-center gap-1"
              >
                {(
                  [
                    { id: "auto", label: messages.chrome.themeAuto, Icon: Monitor },
                    { id: "light", label: messages.chrome.themeLight, Icon: Sun },
                    { id: "dark", label: messages.chrome.themeDark, Icon: Moon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = themeMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setThemeMode(id)}
                      aria-label={label}
                      aria-pressed={active}
                      className={cn(
                        "flex size-6 items-center justify-center rounded-xs border transition-colors",
                        active
                          ? "border-primary-line bg-primary-soft text-primary-text"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="size-3" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-muted-foreground">
                {messages.admin.accent}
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
                      "size-2 rounded-full transition-transform",
                      accent === opt.id
                        ? "scale-125 ring-2 ring-foreground ring-offset-1 ring-offset-surface-solid"
                        : "opacity-75 hover:opacity-100"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              data-testid="admin-locale-switcher"
              onClick={() => setLocale(locale === "en" ? "bn" : "en")}
              aria-label={messages.admin.toggleLanguage}
              className="mx-auto flex size-8 items-center justify-center rounded-sm border border-line bg-surface-solid/80 font-mono text-[10px] font-semibold text-primary-text hover:text-foreground"
            >
              {locale === "en" ? "EN" : "বাং"}
            </button>
            <button
              type="button"
              onClick={() =>
                setThemeMode(themeMode === "dark" ? "light" : "dark")
              }
              aria-label={messages.admin.toggleTheme}
              className="mx-auto flex size-8 items-center justify-center rounded-sm border border-line bg-surface-solid/80 text-muted-foreground hover:text-foreground"
            >
              {themeMode === "light" ? (
                <Sun className="size-3.5" />
              ) : (
                <Moon className="size-3.5" />
              )}
            </button>
          </div>
        )}

        <form action={signOutAction} className="w-full">
          <button
            type="submit"
            title={messages.admin.signOut}
            className="inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-sm border border-line bg-surface-solid/85 px-2 py-1 text-[11px] font-medium text-ink-soft transition-colors hover:border-destructive/40 hover:text-destructive"
          >
            <LogOut className="size-3.5 shrink-0" />
            {!collapsed ? <span>{messages.admin.signOut}</span> : null}
          </button>
        </form>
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
      <aside
        className={cn(
          "cms-rail-desktop hidden shrink-0 transition-[width] duration-200 lg:flex lg:h-full lg:flex-col lg:overflow-y-auto",
          collapsed ? "w-[66px]" : "w-[252px]"
        )}
      >
        <SidebarContents
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          ownerEmail={ownerEmail}
          signOutAction={signOutAction}
        />
      </aside>

      <div
        data-slot="admin-mobile-drawer"
        data-state={mobileOpen ? "open" : "closed"}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className="cms-mobile-drawer fixed inset-0 z-50 flex lg:hidden"
      >
          <div
            data-slot="admin-mobile-backdrop"
            aria-hidden="true"
            onClick={onCloseMobile}
            className="cms-mobile-backdrop fixed inset-0 bg-black/45 backdrop-blur-xs"
          />
          <aside className="cms-glass cms-mobile-drawer-panel relative z-10 m-2.5 flex h-[calc(100dvh-20px)] w-[268px] max-w-[85vw] flex-col rounded-sm border">
            <SidebarContents
              collapsed={false}
              onNavigate={onCloseMobile}
              ownerEmail={ownerEmail}
              signOutAction={signOutAction}
              showMobileClose
            />
          </aside>
      </div>
    </>
  );
}
