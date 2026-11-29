"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  FileCheck2,
  MessageSquare,
  GraduationCap,
  X,
} from "lucide-react";

interface InstructorSidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export function InstructorSidebar({
  mobileOpen = false,
  setMobileOpen,
}: InstructorSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      name: "Overview",
      href: "/instructor",
      icon: LayoutDashboard,
      active: pathname === "/instructor",
    },
    {
      name: "Courses",
      href: "/instructor/courses",
      icon: BookOpen,
      active: pathname.startsWith("/instructor/courses"),
    },
    {
      name: "Assignments",
      href: "/instructor/assignments",
      icon: FileCheck2,
      active: pathname.startsWith("/instructor/assignments"),
    },
    {
      name: "Messages",
      href: "/instructor/messages",
      icon: MessageSquare,
      active: pathname.startsWith("/instructor/messages"),
    },
  ];

  const navContent = (
    <div className="flex flex-col h-full bg-[#0B1E2B] text-slate-300 w-64 select-none border-r border-slate-800/80">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between gap-2 border-b border-slate-800/80 shrink-0">
        <Link href="/instructor" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-xl bg-[#0A5C4C] text-white flex items-center justify-center font-black shadow-xs shrink-0">
            <GraduationCap className="w-4 h-4 text-emerald-300" />
          </div>
          <span className="text-sm font-black tracking-tight text-white font-display whitespace-nowrap">
            fun &amp; learn
          </span>
        </Link>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-800/90 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
            Instructor
          </span>
          {setMobileOpen && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation Scroll */}
      <div className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 pb-8 space-y-5 text-xs font-medium">
        <div>
          <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">
            Workspace
          </div>
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen && setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${
                    item.active
                      ? "bg-[#16384C] text-white font-bold shadow-xs"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      item.active ? "text-teal-400" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex"
          onClick={() => setMobileOpen && setMobileOpen(false)}
        >
          <div className="relative h-full" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </div>
        </div>
      )}

      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>
    </>
  );
}
