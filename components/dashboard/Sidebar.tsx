"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  GraduationCap,
  Calendar,
  FileCheck2,
  MessageSquare,
  Library,
  PlusCircle,
  CreditCard,
  User,
  Settings,
  HelpCircle,
  X,
} from "lucide-react";

interface SidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export function Sidebar({ mobileOpen = false, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      name: "My learning",
      href: "/dashboard/my-learning",
      icon: GraduationCap,
      active: pathname.startsWith("/dashboard/my-learning"),
    },
    {
      name: "Schedule",
      href: "/dashboard/schedule",
      icon: Calendar,
      active: pathname.startsWith("/dashboard/schedule"),
    },
    {
      name: "Assignments",
      href: "/dashboard/assignments",
      icon: FileCheck2,
      active: pathname.startsWith("/dashboard/assignments"),
    },
    {
      name: "Messages",
      href: "/dashboard/messages",
      icon: MessageSquare,
      active: pathname === "/dashboard/messages",
    },
    {
      name: "Learning library",
      href: "/dashboard/library",
      icon: Library,
      active: pathname === "/dashboard/library",
    },
    {
      name: "Enrollment",
      href: "/dashboard/enrollment",
      icon: PlusCircle,
      active: pathname.startsWith("/dashboard/enrollment"),
    },
    {
      name: "Billing",
      href: "/dashboard/billing",
      icon: CreditCard,
      active: pathname.startsWith("/dashboard/billing"),
    },
    {
      name: "My profile",
      href: "/dashboard/profile",
      icon: User,
      active: pathname.startsWith("/dashboard/profile"),
    },
    {
      name: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
      active: pathname.startsWith("/dashboard/settings"),
    },
    {
      name: "Help",
      href: "/dashboard/help",
      icon: HelpCircle,
      active: pathname.startsWith("/dashboard/help"),
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90 w-64 lg:w-68 select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-[#0A5C4C] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="text-lg font-black tracking-tight text-[#0B1E2B] font-display">
            fun &amp; learn
          </span>
        </Link>

        {setMobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 overflow-y-auto sidebar-scroll p-4 pb-8">
        <div className="mb-2 px-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            Student Workspace
          </span>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  item.active
                    ? "bg-[#EAF5F2] text-[#0A5C4C] dark:bg-[#16384C] dark:text-emerald-300"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    item.active ? "text-[#0A5C4C] dark:text-emerald-300" : "text-slate-400"
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen && setMobileOpen(false)}
        >
          <div
            className="fixed inset-y-0 left-0 z-50 w-68 bg-white shadow-2xl animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
