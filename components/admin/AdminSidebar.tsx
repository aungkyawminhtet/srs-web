"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Calendar,
  Users,
  GraduationCap,
  MessageSquare,
  BookOpen,
  BookMarked,
  CreditCard,
  BarChart3,
  CalendarClock,
  Library,
  CheckSquare,
  Mail,
  Trophy,
  History,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { useProfileQuery } from "@/hooks/api";
import {
  canAccessAdminPath,
  getStaffRoleMeta,
  isAdminWorkspaceRole,
} from "@/lib/permissions";

export function AdminSidebar() {
  const pathname = usePathname();
  const { data: nextAuthSession } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [storedRole, setStoredRole] = useState<string | null>(null);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const sync = () => {
      const auth = getStoredAuth();
      setStoredRole(auth?.role || null);
      setHasToken(Boolean(getAuthToken()));
    };
    sync();
    window.addEventListener("auth-session-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth-session-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const { data: liveProfile } = useProfileQuery(hasToken);

  const candidateRoles = [
    liveProfile?.role,
    storedRole,
    nextAuthSession?.user?.role,
  ];
  const activeRole =
    candidateRoles.find((r) => isAdminWorkspaceRole(r)) || "admin";
  const roleMeta = getStaffRoleMeta(activeRole);

  const allWorkspaceNav = [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "User management", href: "/admin/students", icon: Users },
    { label: "Tutors", href: "/admin/tutors", icon: GraduationCap },
    { label: "Lessons", href: "/admin/lessons", icon: Calendar },
    { label: "Programs", href: "/admin/programs", icon: BookOpen },
    { label: "Subjects", href: "/admin/subjects", icon: BookMarked },
    { label: "Payments", href: "/admin/payments", icon: CreditCard },
    { label: "Consultations", href: "/admin/consultations", icon: MessageSquare },
    { label: "Reports", href: "/admin/reports", icon: BarChart3 },
  ];

  const allManageNav = [
    { label: "Scheduling", href: "/admin/scheduling", icon: CalendarClock },
    { label: "Learning content", href: "/admin/content", icon: Library },
    { label: "Activities & contact", href: "/admin/platform-activities", icon: Trophy },
    { label: "Attendance & progress", href: "/admin/attendance", icon: CheckSquare },
    { label: "Communications", href: "/admin/communications", icon: Mail },
    { label: "Activity history", href: "/admin/activity", icon: History },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ];

  const adminNav = allWorkspaceNav.filter((item) =>
    canAccessAdminPath(activeRole, item.href)
  );
  const manageNav = allManageNav.filter((item) =>
    canAccessAdminPath(activeRole, item.href)
  );

  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    if (href === "/admin/students") {
      return (
        pathname.startsWith("/admin/students") ||
        pathname.startsWith("/admin/roles") ||
        pathname.startsWith("/admin/team")
      );
    }
    return pathname.startsWith(href);
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#0B1E2B] text-slate-300 w-64 select-none border-r border-slate-800/80">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between gap-2 border-b border-slate-800/80 shrink-0">
        <Link href="/admin" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-[#F4A261] text-[#0B1E2B] flex items-center justify-center font-black shadow-xs shrink-0">
            <BookOpen className="w-4 h-4 text-[#0B1E2B]" />
          </div>
          <span className="text-base font-black tracking-tight text-white font-display whitespace-nowrap">
            fun &amp; learn
          </span>
        </Link>
        <span
          title={roleMeta.label}
          className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-800/90 text-teal-300 border border-teal-500/30 whitespace-nowrap"
        >
          {roleMeta.shortLabel}
        </span>
      </div>

      {/* Navigation Scroll */}
      <div className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 pb-8 space-y-5 text-xs font-medium">
        {/* ADMIN WORKSPACE */}
        {adminNav.length > 0 && (
          <div>
            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">
              Workspace
            </div>
            <div className="space-y-0.5">
              {adminNav.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${
                      active
                        ? "bg-[#16384C] text-white font-bold shadow-xs"
                        : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-teal-400" : "text-slate-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* MANAGE WORKSPACE */}
        {manageNav.length > 0 && (
          <div>
            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">
              Management
            </div>
            <div className="space-y-0.5">
              {manageNav.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${
                      active
                        ? "bg-[#16384C] text-white font-bold shadow-xs"
                        : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-teal-400" : "text-slate-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-2.5 left-3 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 bg-[#0B1E2B] text-white rounded-xl shadow-lg border border-slate-700 cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex"
          onClick={() => setMobileOpen(false)}
        >
          <div className="relative h-full" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>
    </>
  );
}
