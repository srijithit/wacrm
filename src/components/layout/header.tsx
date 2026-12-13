"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Award,
  Bell,
  Bot,
  Building2,
  ChevronDown,
  Cloud,
  GitBranch,
  LayoutGrid,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Search,
  Settings as SettingsIcon,
  ShoppingBag,
  User,
  Users,
  Workflow,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ModeToggle } from "@/components/layout/mode-toggle";
import { SignOutConfirmDialog } from "@/components/layout/sign-out-dialog";

interface HeaderProps {
  /** Wired to the shell's drawer state. Used only on mobile — the hamburger button is hidden on lg+. */
  onOpenSidebar?: () => void;
  /** Renders the ZenAiWa brand mark in the top-left of the navbar (used on /dashboard where desktop sidebar is hidden). */
  showBrandMark?: boolean;
}

const QUICK_ROUTES = [
  { label: "Home", subtitle: "Workspace overview & setup", href: "/dashboard", icon: LayoutGrid },
  { label: "WhatsApp Inbox", subtitle: "Live conversations & AI Auto-Pilot", href: "/inbox", icon: MessageSquare },
  { label: "Contacts", subtitle: "Leads, segments & CSV imports", href: "/contacts", icon: Users },
  { label: "AI Assistants", subtitle: "Prompt studio, API keys & RAG docs", href: "/agents", icon: Bot },
  { label: "Campaigns", subtitle: "Broadcasts & mass WhatsApp messaging", href: "/broadcasts", icon: Megaphone },
  { label: "Automations", subtitle: "Event triggers & workflow funnels", href: "/automations", icon: Zap },
  { label: "Templates", subtitle: "Approved Meta WhatsApp templates", href: "/templates", icon: LayoutGrid },
  { label: "Pipelines", subtitle: "CRM deals & kanban stages", href: "/pipelines", icon: GitBranch },
  { label: "Flows", subtitle: "Interactive WhatsApp Flow builder", href: "/flows", icon: Workflow },
  { label: "Manage Settings", subtitle: "Profile, WhatsApp API & security", href: "/settings", icon: SettingsIcon },
  { label: "Plans & Billing", subtitle: "Upgrade workspace & view billing", href: "/plans", icon: Award },
];

export function Header({ onOpenSidebar, showBrandMark = false }: HeaderProps) {
  const t = useTranslations("Header");
  const pathname = usePathname();
  const router = useRouter();
  const { profile, account, accountRole, signOut, isPlatformAdmin } = useAuth();
  const unreadNotifications = useUnreadNotifications();

  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredRoutes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return QUICK_ROUTES;
    return QUICK_ROUTES.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.href.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const initial =
    profile?.full_name?.charAt(0)?.toUpperCase() ??
    profile?.email?.charAt(0)?.toUpperCase() ??
    "U";

  const isHome = pathname === "/dashboard";
  const isIntegration =
    pathname.startsWith("/settings") &&
    typeof window !== "undefined" &&
    window.location.search.includes("whatsapp");

  const displayName = profile?.full_name ?? t("defaultUser");
  const roleBadge = accountRole ? accountRole.toUpperCase() : "USER";

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-4 lg:px-8">
      <div className="flex min-w-0 items-center gap-3 lg:gap-8">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label={t("openMenu")}
          className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        {showBrandMark && (
          <Link href="/dashboard" className="hidden shrink-0 items-center lg:flex">
            <Image
              src="/zenaiwa-logo.png"
              alt="ZenAiWa"
              width={112}
              height={28}
              className="h-7 w-[112px] object-contain dark:brightness-0 dark:invert"
              priority
            />
          </Link>
        )}

        <nav aria-label="Top Navigation" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/dashboard"
            className={cn(
              "rounded-full px-4 py-2 text-sm transition-colors",
              isHome
                ? "bg-brand-blue-soft font-medium text-brand-blue"
                : "font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
          >
            {t("home")}
          </Link>

          <Link
            href="/inbox"
            className={cn(
              "rounded-full px-4 py-2 text-sm transition-colors",
              !isHome && !isIntegration
                ? "font-semibold text-brand-blue"
                : "font-semibold text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
          >
            {t("workspace")}
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors focus:outline-none",
                isIntegration
                  ? "bg-brand-blue-soft text-brand-blue"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <span>{t("integration")}</span>
              <ChevronDown className="size-3.5 opacity-75" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={8}
              className="w-56 rounded-[14px] border border-border-mint bg-popover p-1.5 text-popover-foreground shadow-[0_4px_12px_-2px_rgba(0,0,0,0.08)]"
            >
              <DropdownMenuItem
                render={
                  <Link
                    href="/settings?tab=whatsapp"
                    className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm text-foreground"
                  />
                }
              >
                <Cloud className="size-4 text-primary" />
                {t("metaCloudApi")}
              </DropdownMenuItem>
              <DropdownMenuItem
                render={
                  <Link
                    href="/settings?tab=api"
                    className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm text-foreground"
                  />
                }
              >
                <ShoppingBag className="size-4 text-brand-blue" />
                {t("ecommerceWp")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="hidden h-9 w-48 items-center justify-between rounded-full border border-border bg-background px-3.5 text-[13px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground md:flex xl:w-60"
        >
          <span className="flex items-center gap-2">
            <Search className="size-3.5 shrink-0" />
            <span>{t("searchPlaceholder")}</span>
          </span>
          <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label={t("searchPlaceholder")}
          className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
        >
          <Search className="size-4" />
        </button>

        <Link
          href="/notifications"
          aria-label={t("notifications")}
          title={t("notifications")}
          className="relative flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Bell className="size-4" />
          {unreadNotifications > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {unreadNotifications > 9 ? "9+" : unreadNotifications}
            </span>
          )}
        </Link>

        <ModeToggle className="size-9 rounded-full border border-border bg-card" />

        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-[42px] items-center gap-2 rounded-full border border-border bg-card pl-2 pr-2.5 transition-colors hover:bg-muted/50 focus:outline-none data-popup-open:bg-muted/50 sm:pr-3"
            aria-label={t("openAccountMenu")}
          >
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {initial}
            </div>
            <span className="hidden text-sm font-semibold text-foreground sm:inline">
              {displayName}
            </span>
            <span className="hidden rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.5px] text-primary sm:inline-flex">
              {roleBadge}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-[280px] overflow-hidden rounded-[20px] border border-border bg-popover p-0 text-popover-foreground shadow-[0_12px_32px_-8px_rgba(24,28,35,0.12)]"
          >
            <div className="border-b border-border/80 px-5 py-4">
              <p className="truncate text-[15px] font-bold text-foreground leading-[22px]">
                {account?.name ?? displayName}
              </p>
              <p className="truncate font-mono text-[13px] text-muted-foreground leading-[18px]">
                {profile?.email ?? ""}
              </p>
              {accountRole && (
                <div className="mt-2.5">
                  <span className="inline-flex items-center rounded-[6px] bg-[#dcfce7] px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.55px] text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-300">
                    {roleBadge}
                  </span>
                </div>
              )}
            </div>

            <div className="p-2">
              <DropdownMenuItem
                render={
                  <Link
                    href="/plans"
                    className="flex items-center gap-2 rounded-[14px] px-3 py-2.5 text-sm font-medium text-foreground"
                  />
                }
              >
                <Award className="size-4 text-primary" />
                {t("subscriptionPlans")}
              </DropdownMenuItem>
              <DropdownMenuItem
                render={
                  <Link
                    href="/settings?tab=profile"
                    className="flex items-center gap-2 rounded-[14px] px-3 py-2.5 text-sm font-medium text-foreground"
                  />
                }
              >
                <User className="size-4 text-muted-foreground" />
                {t("menuProfile")}
              </DropdownMenuItem>
              {isPlatformAdmin && (
                <DropdownMenuItem
                  render={
                    <Link
                      href="/settings?tab=tenants"
                      className="flex items-center gap-2 rounded-[14px] px-3 py-2.5 text-sm font-medium text-foreground"
                    />
                  }
                >
                  <Building2 className="size-4 text-muted-foreground" />
                  {t("menuTenants")}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                render={
                  <Link
                    href="/settings?tab=whatsapp"
                    className="flex items-center gap-2 rounded-[14px] px-3 py-2.5 text-sm font-medium text-foreground"
                  />
                }
              >
                <SettingsIcon className="size-4 text-muted-foreground" />
                {t("menuSettings")}
              </DropdownMenuItem>
            </div>

            <DropdownMenuSeparator className="my-0 bg-border/80" />

            <div className="p-2">
              <DropdownMenuItem
                onClick={() => setSignOutConfirmOpen(true)}
                className="flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-sm font-semibold text-[#ba1a1a] focus:bg-[#ffdad6]/30 focus:text-[#ba1a1a] dark:text-red-400"
              >
                <LogOut className="size-4" />
                {t("menuSignOut")}
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Quick Navigation & Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="rounded-[20px] border border-border bg-card p-0 shadow-xl sm:max-w-lg">
          <DialogHeader className="border-b border-border px-5 py-4">
            <DialogTitle className="text-sm font-semibold text-foreground">
              {t("searchTitle")}
            </DialogTitle>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="h-10 rounded-full border-border bg-background pl-9 pr-4 text-sm"
              />
            </div>
          </DialogHeader>
          <div className="max-h-72 overflow-y-auto p-2">
            {filteredRoutes.map((route) => (
              <button
                key={route.href}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                  router.push(route.href);
                }}
                className="flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors hover:bg-primary-soft/60"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <route.icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    {route.label}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {route.subtitle}
                  </p>
                </div>
              </button>
            ))}
            {filteredRoutes.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                No matching workspace sections.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <SignOutConfirmDialog
        open={signOutConfirmOpen}
        onOpenChange={setSignOutConfirmOpen}
        onConfirm={signOut}
        title={t("signOutConfirmTitle")}
        description={t("signOutConfirmDesc")}
        confirmLabel={t("signOutConfirmYes")}
        cancelLabel={t("signOutConfirmNo")}
      />
    </header>
  );
}
