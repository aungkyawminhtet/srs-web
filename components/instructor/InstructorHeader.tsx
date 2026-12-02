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

interface InstructorHeaderProps {
  onMenuClick?: () => void;
}

const INSTRUCTOR_LABELS: Record<string, string> = {
  courses: "Courses",
  assignments: "Assignments",
  messages: "Messages",
  profile: "My profile",
};

export function InstructorHeader({ onMenuClick }: InstructorHeaderProps) {
  const pathname = usePathname();

  const getBreadcrumbs = (): { label: string; href?: string }[] => {
    if (pathname === "/instructor") {
      return [{ label: "Overview" }];
    }

    const parts = pathname.replace(/^\/instructor\/?/, "").split("/").filter(Boolean);
    const section = parts[0] || "";
    const sectionLabel =
      INSTRUCTOR_LABELS[section] ||
      section.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    if (parts.length === 1) {
      return [{ label: sectionLabel }];
    }

    if (section === "courses") {
      return [
        { label: "Courses", href: "/instructor/courses" },
        { label: "Syllabus" },
      ];
    }

    if (section === "assignments") {
      if (parts.includes("submissions")) {
        return [
          { label: "Assignments", href: "/instructor/assignments" },
          { label: "Submission Review" },
        ];
      }
      return [
        { label: "Assignments", href: "/instructor/assignments" },
        { label: "Submissions" },
      ];
    }

    return [{ label: sectionLabel }];
  };

  const crumbs = getBreadcrumbs();

  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-4">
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
                render={<Link href="/instructor" />}
                className="text-sm font-semibold text-slate-500 hover:text-slate-900"
              >
                Instructor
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
        <MessageNotificationBell portal="instructor" />
        <HeaderPreferencesAndProfile portal="instructor" />
      </div>
    </header>
  );
}
