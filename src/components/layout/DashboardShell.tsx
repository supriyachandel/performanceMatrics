"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquareHeart,
  Plug,
  RefreshCw,
  Settings,
  Sparkles,
  Upload,
  Users,
  X,
  CheckCheck,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { formatDateTime } from "@/lib/utils/format";

const NAV_ITEMS = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Campaigns", href: "/campaigns", icon: FolderKanban },
  { label: "Influencers", href: "/influencers", icon: Users },
  { label: "Content Library", href: "/content", icon: Library },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Sentiment Analysis", href: "/sentiment", icon: MessageSquareHeart },
  { label: "Reports", href: "/reports", icon: FileSpreadsheet },
  { label: "Integrations", href: "/integrations", icon: Plug },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function DashboardShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    session,
    store,
    isRefreshing,
    refreshAllData,
    logout,
    markNotificationsRead,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !session) {
      router.replace("/login");
    }
  }, [hydrated, session, router]);

  if (!hydrated || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <p className="text-xs font-medium text-slate-500">
            Loading InfluenceIQ workspace...
          </p>
        </div>
      </div>
    );
  }

  const unreadCount = store.notifications.filter((n) => !n.read).length;

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/80">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-white shadow-sm">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                InfluenceIQ
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-indigo-600">
                Creator Intel
              </span>
            </div>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Upload Action */}
        <div className="px-3.5 pt-4 pb-2">
          <Link
            href="/upload"
            onClick={() => setMobileMenuOpen(false)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all shadow-soft",
              pathname === "/upload"
                ? "bg-indigo-700 text-white"
                : "bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700"
            )}
          >
            <Upload className="h-3.5 w-3.5" />
            Import Excel / CSV
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 px-3 py-2">
          <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all",
                  active
                    ? "bg-indigo-50/90 text-indigo-700 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.16)]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    active
                      ? "text-indigo-600"
                      : "text-slate-400 group-hover:text-slate-600"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Demo Notice & Profile */}
      <div className="border-t border-slate-100 p-3.5 space-y-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <div className="flex items-center justify-between">
            <Badge variant="purple" className="text-[10px] px-2 py-0">
              Demo Mode
            </Badge>
            <span className="text-[10px] text-slate-400">LocalStorage</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
            Sample metrics & simulated syncs. Data persists locally in your browser.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
              {store.profile.avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">
                {store.profile.name}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {store.profile.agencyName}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/70">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-64 z-50">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base sm:text-lg font-semibold tracking-tight text-slate-900">
                  {title}
                </h1>
                <Badge variant="default" className="hidden sm:inline-flex text-[10px]">
                  Demo Workspace
                </Badge>
              </div>
              {subtitle && (
                <p className="hidden sm:block truncate text-xs text-slate-500">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {actions}

            {/* Sync / Refresh Trigger */}
            <div className="hidden md:flex flex-col items-end mr-1">
              <span className="text-[10px] font-medium text-slate-400">
                Last Synced
              </span>
              <span className="text-[11px] font-medium text-slate-600">
                {formatDateTime(store.syncMeta.lastSyncedAt)}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => void refreshAllData()}
              disabled={isRefreshing}
              title="Simulate refreshing performance metrics & saving a historical snapshot"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
              />
              <span className="hidden sm:inline">
                {isRefreshing ? "Syncing..." : "Refresh Data"}
              </span>
            </Button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-soft hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 z-40 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-elevated">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-xs font-semibold text-slate-900">
                        Notifications
                      </span>
                      <button
                        onClick={markNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        <CheckCheck className="h-3 w-3" />
                        Mark all read
                      </button>
                    </div>
                    <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                      {store.notifications.map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            "rounded-lg p-2.5 text-xs transition-colors",
                            n.read ? "bg-slate-50/70" : "bg-indigo-50/60 border border-indigo-100"
                          )}
                        >
                          <div className="flex items-start gap-2">
                            <AlertCircle
                              className={cn(
                                "mt-0.5 h-3.5 w-3.5 shrink-0",
                                n.type === "warning"
                                  ? "text-amber-500"
                                  : n.type === "success"
                                    ? "text-emerald-500"
                                    : "text-indigo-500"
                              )}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-slate-800">{n.title}</p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {n.message}
                              </p>
                              <p className="mt-1 text-[10px] text-slate-400">
                                {formatDateTime(n.timestamp)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex text-slate-600 hover:text-rose-600"
              onClick={() => {
                logout();
                router.replace("/login");
              }}
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
