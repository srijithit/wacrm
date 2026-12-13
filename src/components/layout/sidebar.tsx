"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Award,
  Bot,
  GitBranch,
  LayoutGrid,
  LogOut,
  Megaphone,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
  Workflow,
  X,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useTotalUnread } from "@/hooks/use-total-unread";
import { SignOutConfirmDialog } from "@/components/layout/sign-out-dialog";

const COLLAPSE_STORAGE_KEY = "zenaiwa.sidebar-collapsed";

interface NavItem {
  href: string;
  labelKey: string;
  icon: typeof MessageSquare;
  beta?: boolean;
}

interface NavGroup {
  id: string;
  labelKey: string;
  pillHeader?: boolean;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "workspace",
    labelKey: "groupWorkspace",
    pillHeader: true,
    items: [
      { href: "/inbox", labelKey: "whatsappInbox", icon: MessageSquare },
      { href: "/contacts", labelKey: "contacts", icon: Users },
      { href: "/pipelines", labelKey: "pipelines", icon: GitBranch },
    ],
  },
  {
    id: "ai",
    labelKey: "groupAi",
    items: [{ href: "/agents", labelKey: "aiAssistants", icon: Bot }],
  },
  {
    id: "engagement",
    labelKey: "groupEngagement",
    items: [
      { href: "/broadcasts", labelKey: "campaigns", icon: Megaphone },
      { href: "/automations", labelKey: "automations", icon: Zap },
      { href: "/templates", labelKey: "templates", icon: LayoutGrid },
      { href: "/flows", labelKey: "flows", icon: Workflow, beta: true },
    ],
  },
  {
    id: "account",
    labelKey: "groupAccount",
    items: [
      { href: "/settings", labelKey: "manage", icon: Settings },
      { href: "/plans", labelKey: "plans", icon: Award },
    ],
  },
];

interface SidebarProps {
  /** Controlled on mobile by the Header's hamburger button. Ignored on lg+. */
  open?: boolean;
  onClose?: () => void;
  /** When true, hides the static desktop sidebar (e.g. Home Bento view) while keeping the mobile drawer active. */
  hideOnDesktop?: boolean;
}

export function Sidebar({
  open = false,
  onClose,
  hideOnDesktop = false,
}: SidebarProps) {
  const t = useTranslations("Sidebar");
  const pathname = usePathname();
  const { profile, accountRole, signOut } = useAuth();
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const totalUnread = useTotalUnread();

  useEffect(() => {
    try {
      const stored = localStorage.getItem(COLLAPSE_STORAGE_KEY);
      if (stored === "true") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    onClose?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const initial =
    profile?.full_name?.charAt(0)?.toUpperCase() ??
    profile?.email?.charAt(0)?.toUpperCase() ??
    "U";

  const roleText = accountRole ? accountRole.toUpperCase() : "MEMBER";

  return (
    <>
      <button
        type="button"
        aria-label={t("closeMenu")}
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-30 bg-background/70 backdrop-blur-sm transition-opacity lg:hidden",
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex h-full w-[240px] flex-col border-r border-sidebar-border bg-sidebar font-[family-name:var(--font-sidebar)] transition-transform duration-200 ease-out will-change-transform",
          open ? "translate-x-0" : "-translate-x-full",
          hideOnDesktop
            ? "lg:hidden"
            : cn(
                "lg:static lg:z-0 lg:translate-x-0 lg:transition-[width] lg:duration-200",
                collapsed ? "lg:w-[76px]" : "lg:w-[240px]",
              ),
        )}
        aria-label={t("primaryNav")}
      >
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center justify-between border-b border-sidebar-border px-5",
            collapsed && "lg:justify-center lg:px-3",
          )}
        >
          <Link
            href="/dashboard"
            className={cn(
              "flex items-center gap-2 overflow-hidden",
              collapsed && "lg:hidden",
            )}
          >
            <Image
              src="/zenaiwa-logo.png"
              alt={t("title")}
              width={112}
              height={28}
              className="h-7 w-[112px] object-contain dark:brightness-0 dark:invert"
              priority
            />
          </Link>

          {!hideOnDesktop && (
            <button
              type="button"
              onClick={toggleCollapse}
              aria-label={
                collapsed ? t("expandSidebar") : t("collapseSidebar")
              }
              title={collapsed ? t("expandSidebar") : t("collapseSidebar")}
              className="hidden size-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={t("closeMenu")}
            className="flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <div className="flex flex-col gap-6">
            {NAV_GROUPS.map((group) => (
              <div key={group.id} className="flex flex-col gap-1">
                {group.pillHeader ? (
                  <div
                    className={cn(
                      "mb-1 rounded-full bg-surface-mint px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.55px] text-muted-foreground dark:bg-muted/70",
                      collapsed && "lg:hidden",
                    )}
                  >
                    {t(group.labelKey)}
                  </div>
                ) : (
                  <div
                    className={cn(
                      "px-3 pb-0.5 text-[11px] font-semibold uppercase tracking-[0.55px] text-muted-foreground",
                      collapsed && "lg:hidden",
                    )}
                  >
                    {t(group.labelKey)}
                  </div>
                )}

                <ul className="flex flex-col gap-1">
                  {group.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                    const showUnread =
                      item.href === "/inbox" && totalUnread > 0 && !isActive;

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          title={collapsed ? t(item.labelKey) : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-[15px] px-3 py-2 text-[14px] transition-colors",
                            collapsed && "lg:justify-center lg:px-2",
                            isActive
                              ? "bg-primary-soft font-semibold text-primary dark:bg-primary/15 dark:text-primary"
                              : "font-medium text-muted-foreground hover:bg-surface-mint hover:text-foreground dark:hover:bg-muted",
                          )}
                        >
                          <item.icon
                            className={cn(
                              "size-[16px] shrink-0",
                              isActive
                                ? "text-primary"
                                : "text-muted-foreground",
                            )}
                          />
                          <span
                            className={cn(
                              "flex-1 truncate leading-5",
                              collapsed && "lg:hidden",
                            )}
                          >
                            {t(item.labelKey)}
                          </span>
                          {item.beta && !collapsed && (
                            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                              {t("beta")}
                            </span>
                          )}
                          {showUnread && (
                            <span
                              aria-label={t("unreadConversations", {
                                count: totalUnread,
                              })}
                              className={cn(
                                "relative flex size-2 shrink-0",
                                collapsed && "lg:absolute lg:right-2 lg:top-2",
                              )}
                            >
                              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
                              <span className="relative inline-flex size-2 rounded-full bg-primary" />
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        {/* Bottom User Footer (matches Figma Campaigns/Templates sidebar footer) */}
        <div
          className={cn(
            "shrink-0 border-t border-sidebar-border px-4 py-3.5",
            collapsed && "lg:px-2",
          )}
        >
          <div
            className={cn(
              "flex items-center justify-between gap-2",
              collapsed && "lg:flex-col",
            )}
          >
            <Link
              href="/settings?tab=profile"
              className="flex min-w-0 items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-muted/60"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {initial}
              </div>
              <div className={cn("min-w-0", collapsed && "lg:hidden")}>
                <p className="truncate text-sm font-semibold text-foreground leading-5">
                  {profile?.full_name ?? t("defaultUser")}
                </p>
                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.4px] text-muted-foreground leading-[14px]">
                  {roleText}
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSignOutConfirmOpen(true)}
              aria-label={t("menuSignOut")}
              title={t("menuSignOut")}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      <SignOutConfirmDialog
        open={signOutConfirmOpen}
        onOpenChange={setSignOutConfirmOpen}
        onConfirm={signOut}
        title={t("signOutConfirmTitle")}
        description={t("signOutConfirmDesc")}
        confirmLabel={t("signOutConfirmYes")}
        cancelLabel={t("signOutConfirmNo")}
      />
    </>
  );
}
