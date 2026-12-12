"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  BookMarked,
  ClipboardCheck,
  Compass,
  FileText,
  Film,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusSquare,
  Settings,
  Shield,
  Sun,
  TrendingUp,
  Users,
  Video,
  X,
  FolderKanban,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { UserProfile, UserRole } from "@/lib/types/ebma";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchExact?: boolean;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  student: [
    { href: "/student", label: "Dashboard", icon: LayoutDashboard, matchExact: true },
    { href: "/student/modules", label: "Modules", icon: BookOpen },
    { href: "/student/terms", label: "Term Library", icon: BookMarked },
    { href: "/student/multimedia", label: "Multimedia", icon: Film },
    { href: "/student/diagram", label: "Chordate Plate", icon: Compass },
    { href: "/student/quizzes", label: "Quizzes", icon: ClipboardCheck },
    { href: "/student/courses", label: "Courses", icon: GraduationCap },
    { href: "/student/assignments", label: "Assignments", icon: FileText },
    { href: "/student/progress", label: "Progress", icon: TrendingUp },
  ],
  lecturer: [
    { href: "/lecturer", label: "Overview", icon: LayoutDashboard, matchExact: true },
    { href: "/lecturer/courses", label: "Courses", icon: GraduationCap },
    { href: "/lecturer/students", label: "Students", icon: Users },
    { href: "/lecturer/modules", label: "Modules & Notes", icon: BookOpen },
    { href: "/lecturer/notes/new", label: "Create Note", icon: PlusSquare },
    { href: "/lecturer/assignments", label: "Assignments", icon: FileText },
    { href: "/lecturer/media", label: "Video Library", icon: Video },
  ],
  admin: [
    { href: "/admin", label: "Admin Overview", icon: LayoutDashboard, matchExact: true },
    { href: "/admin/users", label: "Users & Roles", icon: Users },
    { href: "/admin/content", label: "Content Manager", icon: FolderKanban },
    { href: "/admin/media", label: "Media Catalog", icon: Film },
  ],
};

const ROLE_BADGE: Record<UserRole, string> = {
  student: "Student",
  lecturer: "Lecturer",
  admin: "Administrator",
};

export function AppShell({
  profile,
  children,
}: {
  profile: UserProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, toggleQuickTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const navItems = NAV_BY_ROLE[profile.role] ?? [];

  const isActive = (item: NavItem) => {
    if (item.matchExact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut({ scope: "local" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  const renderLinks = (onNavigate?: () => void) => (
    <ul className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              prefetch={false}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-primary-fg shadow-xs font-semibold"
                  : "text-text hover:bg-surface-alt"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          </li>
        );
      })}
      <li className="pt-3 mt-3 border-t border-border">
        <Link
          href="/settings"
          prefetch={false}
          onClick={onNavigate}
          aria-current={pathname === "/settings" ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
            pathname === "/settings"
              ? "bg-primary text-primary-fg shadow-xs font-semibold"
              : "text-text hover:bg-surface-alt"
          }`}
        >
          <Settings className="h-4 w-4 shrink-0" />
          <span>Settings & Profile</span>
        </Link>
      </li>
    </ul>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-bg text-text">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:shrink-0 lg:flex-col border-r border-border bg-surface">
        <div className="p-5 border-b border-border flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.svg"
            alt="EBMA logo"
            className="h-10 w-10 rounded-xl shadow-xs"
          />
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-text leading-none">
              EBMA
            </p>
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-text-muted mt-1">
              Chordata Field Atlas
            </p>
          </div>
        </div>

        <div className="px-4 py-4 border-b border-border bg-surface-alt/50">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: profile.avatarColor || "#0F6B52" }}
              aria-hidden="true"
            >
              {profile.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-text">
                {profile.name}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary mt-0.5">
                {profile.role === "admin" ? (
                  <Shield className="h-3 w-3" />
                ) : null}
                {ROLE_BADGE[profile.role]}
              </span>
            </div>
          </div>
        </div>

        <nav aria-label="Primary" className="flex-1 overflow-y-auto p-4">
          {renderLinks()}
        </nav>

        <div className="p-4 border-t border-border space-y-2">
          <button
            type="button"
            onClick={toggleQuickTheme}
            className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-alt px-3.5 py-2 text-xs font-semibold text-text hover:border-primary"
          >
            <span>Appearance</span>
            <span className="inline-flex items-center gap-1.5 text-primary">
              {resolvedTheme === "dark" ? (
                <>
                  <Moon className="h-3.5 w-3.5" /> Dark
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" /> Light
                </>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger/40 px-3.5 py-2 text-xs font-semibold text-danger hover:bg-danger/10 disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{signingOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface/95 backdrop-blur px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-alt text-text"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href={`/${profile.role}`} prefetch={false} className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.svg"
              alt=""
              className="h-8 w-8 rounded-lg"
            />
            <span className="font-display text-base font-bold text-text">
              EBMA
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
            {ROLE_BADGE[profile.role]}
          </span>
          <button
            type="button"
            onClick={toggleQuickTheme}
            aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-alt text-text"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen ? (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile navigation"
            className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-surface border-r border-border p-4 overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-border">
              <div>
                <p className="font-semibold text-sm text-text">{profile.name}</p>
                <p className="text-xs text-text-muted">{ROLE_BADGE[profile.role]}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="rounded-lg p-2 text-text-muted hover:bg-surface-alt"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1">{renderLinks(() => setMobileMenuOpen(false))}</div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-danger/40 px-3.5 py-2.5 text-sm font-semibold text-danger"
            >
              <LogOut className="h-4 w-4" />
              <span>{signingOut ? "Signing out…" : "Sign out"}</span>
            </button>
          </nav>
        </div>
      ) : null}

      {/* Main Content Area */}
      <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 specimen-backdrop">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
