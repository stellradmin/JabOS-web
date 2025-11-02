"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { dashboardNavItems, type DashboardNavItem } from "@/components/dashboard/nav-config";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LogoutButton } from "@/components/dashboard/logout-button";
import type { UserSession } from "@/types";
import { cn } from "@/lib/utils";

type NavLinkWithState = DashboardNavItem & { href: string; active: boolean };

interface DashboardSidebarProps {
  navLinks: NavLinkWithState[];
  organization: UserSession["organization"];
  onNavigate?: () => void;
}

function DashboardSidebar({ navLinks, organization, onNavigate }: DashboardSidebarProps) {
  const statusVariant =
    organization.subscriptionStatus === "active"
      ? "success"
      : organization.subscriptionStatus === "canceled"
      ? "destructive"
      : "warning";
  const organizationHomeHref = organization.slug ? `/${organization.slug}` : "/";

  return (
    <aside className="flex h-full w-full flex-col gap-5 px-4 py-6 md:w-72">
      <div className="rounded-2xl border border-[hsl(var(--border))]/70 bg-white/85 px-5 py-5 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)] ring-1 ring-inset ring-white/80 backdrop-blur-md">
        <Link
          href={organizationHomeHref}
          className="flex items-center gap-3 text-lg font-semibold text-zinc-950"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-lg text-white shadow-[0_10px_25px_-15px_rgba(244,63,94,0.6)]">
            🥊
          </span>
          <span className="flex-1">{organization.name}</span>
        </Link>
        <div className="mt-4 flex items-center gap-3 text-xs text-zinc-500">
          <Badge variant="secondary" className="capitalize">
            {organization.subscriptionTier}
          </Badge>
          <Badge variant={statusVariant} className="capitalize">
            {organization.subscriptionStatus}
          </Badge>
        </div>
      </div>
      <div className="flex-1 overflow-hidden rounded-2xl border border-[hsl(var(--border))]/70 bg-white/75 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.4)] ring-1 ring-inset ring-white/75 backdrop-blur">
        <nav className="grid max-h-full gap-1.5 overflow-y-auto p-3 pr-1 text-sm font-medium text-zinc-600">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200",
                link.active
                  ? "bg-gradient-to-r from-[rgba(255,198,158,0.28)] via-[rgba(255,234,214,0.6)] to-transparent text-zinc-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] ring-1 ring-inset ring-[rgba(255,188,140,0.65)]"
                  : "hover:bg-white/80 hover:text-zinc-900"
              )}
              onClick={onNavigate}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--border))]/70 bg-white/70 text-zinc-500 transition-colors duration-200 group-hover:text-orange-500",
                  link.active ? "border-transparent bg-white text-orange-500" : ""
                )}
              >
                <link.icon className="h-4 w-4" />
              </span>
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="space-y-3 rounded-2xl border border-[hsl(var(--border))]/70 bg-white/80 px-5 py-4 text-xs text-zinc-500 shadow-[0_12px_38px_-28px_rgba(15,23,42,0.4)] ring-1 ring-inset ring-white/75 backdrop-blur-sm">
        <p className="text-sm font-semibold text-zinc-900">Billing &amp; support</p>
        <p>
          Manage upgrades via{" "}
          <a href="mailto:billing@jabos.app" className="font-medium text-orange-600">
            billing@jabos.app
          </a>
        </p>
        <p>
          Need help? Visit the <span className="font-medium text-zinc-700">Coach Hub</span>{" "}
          or email{" "}
          <a href="mailto:support@jabos.app" className="text-orange-600">
            support@jabos.app
          </a>
        </p>
      </div>
    </aside>
  );
}

interface DashboardShellProps {
  session: UserSession;
  gymSlug: string;
  children: React.ReactNode;
}

export function DashboardShell({ session, gymSlug, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const navLinks = React.useMemo(() => {
    return dashboardNavItems.map<NavLinkWithState>((item) => {
      const href =
        item.href.length === 0 ? `/${gymSlug}` : `/${gymSlug}/${item.href}`;
      const active =
        item.href.length === 0
          ? pathname === `/${gymSlug}`
          : pathname.startsWith(`/${gymSlug}/${item.href}`);
      return { ...item, href, active };
    });
  }, [gymSlug, pathname]);

  const activeNav = React.useMemo(
    () => navLinks.find((link) => link.active),
    [navLinks]
  );

  const organization = session.organization;

  return (
    <div className="relative flex min-h-screen">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(255,250,245,0.85)] via-white to-[rgba(255,240,228,0.6)]" />
      </div>
      <div className="hidden md:flex md:min-h-screen md:w-80 lg:w-80">
        <DashboardSidebar navLinks={navLinks} organization={organization} />
      </div>
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="relative h-full w-80 bg-white/90 p-2 shadow-2xl backdrop-blur-xl">
            <DashboardSidebar
              navLinks={navLinks}
              organization={organization}
              onNavigate={() => setMobileNavOpen(false)}
            />
          </div>
          <button
            type="button"
            className="flex-1 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
          />
        </div>
      ) : null}
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-transparent bg-white/70 shadow-[0_12px_30px_-26px_rgba(15,23,42,0.65)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/55">
          <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="text-zinc-500 hover:text-zinc-900 md:hidden"
                onClick={() => setMobileNavOpen((open) => !open)}
                aria-label="Toggle navigation"
              >
                {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-400">
                  Control Room
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-semibold text-zinc-950 md:text-2xl">
                    {organization.name}
                  </h1>
                  {activeNav ? (
                    <Badge variant="neutral" className="rounded-lg">
                      {activeNav.label}
                    </Badge>
                  ) : null}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden text-right text-xs text-zinc-500 sm:flex sm:flex-col">
                <span className="text-sm font-semibold text-zinc-900">
                  {session.user.email}
                </span>
                <Badge variant="neutral" className="capitalize">
                  {session.user.role}
                </Badge>
              </div>
              <Avatar
                name={session.user.email}
                size="sm"
                className="border border-[hsl(var(--border))]/70 bg-white shadow-sm"
              />
              <LogoutButton />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-8 md:px-6 md:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
