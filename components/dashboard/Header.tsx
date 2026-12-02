"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { HeaderPreferencesAndProfile } from "@/components/shared/HeaderPreferencesAndProfile";
import { MessageNotificationBell } from "@/components/shared/MessageNotificationBell";

interface HeaderProps {
  onMenuClick?: () => void;
}

const STUDENT_LABELS: Record<string, string> = {
  "my-learning": "My learning",
  schedule: "Schedule",
  assignments: "Assignments",
  messages: "Messages",
  library: "Learning library",
  enrollment: "Enrollment",
  billing: "Billing",
  progress: "Progress",
  profile: "My profile",
  settings: "Settings",
  help: "Help",
};

export function Header({ onMenuClick }: HeaderProps) {
  const pathname = usePathname();

  const getBreadcrumbs = (): { label: string; href?: string }[] => {
    if (pathname === "/dashboard") {
      return [{ label: "Dashboard" }];
    }

    const parts = pathname.replace(/^\/dashboard\/?/, "").split("/").filter(Boolean);
    const section = parts[0] || "";
    const sectionLabel =
      STUDENT_LABELS[section] ||
      section.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    if (parts.length === 1) {
      return [{ label: sectionLabel }];
    }

    const subLabel = parts[1]
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

    return [
      { label: sectionLabel, href: `/dashboard/${section}` },
      { label: subLabel },
    ];
  };

  const crumbs = getBreadcrumbs();

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#FBFBFA]/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Breadcrumb>
          <BreadcrumbList className="flex-nowrap whitespace-nowrap">
            <BreadcrumbItem>
              <BreadcrumbLink
                render={<Link href="/dashboard" />}
                className="text-sm font-semibold text-slate-500 hover:text-slate-900"
              >
                Student
              </BreadcrumbLink>
            </BreadcrumbItem>

            {crumbs.map((crumb, idx) => (
              <React.Fragment key={`${crumb.label}-${idx}`}>
                <BreadcrumbSeparator className="text-slate-400" />
                <BreadcrumbItem>
                  {crumb.href ? (
                    <BreadcrumbLink
                      render={<Link href={crumb.href} />}
                      className="text-sm font-semibold text-slate-500 hover:text-slate-900"
                    >
                      {crumb.label}
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="text-sm font-bold text-slate-900">
                      {crumb.label}
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <MessageNotificationBell portal="student" />
        <HeaderPreferencesAndProfile portal="student" />
      </div>
    </header>
  );
}
