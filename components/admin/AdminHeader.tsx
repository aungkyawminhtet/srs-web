"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { HeaderPreferencesAndProfile } from "@/components/shared/HeaderPreferencesAndProfile";
import { AdminNotificationBell } from "@/components/admin/AdminNotificationBell";

const ADMIN_LABELS: Record<string, string> = {
  lessons: "Lessons",
  students: "User management",
  tutors: "Tutors",
  consultations: "Consultations",
  programs: "Programs",
  subjects: "Subjects",
  payments: "Payments",
  reports: "Reports",
  scheduling: "Scheduling",
  content: "Learning content",
  "learning-content": "Learning content",
  "platform-activities": "Activities & contact",
  "family-resources": "Family resources",
  attendance: "Attendance & progress",
  communications: "Communications",
  roles: "User management",
  team: "User management",
  activity: "Activity history",
  settings: "Settings",
};

export function AdminHeader() {
  const pathname = usePathname();

  const getBreadcrumbs = (): { label: string; href?: string }[] => {
    if (pathname === "/admin") {
      return [{ label: "Overview" }];
    }

    const parts = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
    const section = parts[0] || "";
    const sectionLabel =
      ADMIN_LABELS[section] ||
      section.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    if (parts.length === 1) {
      return [{ label: sectionLabel }];
    }

    if (section === "tutors") {
      return [
        { label: "Tutors", href: "/admin/tutors" },
        { label: "Profile" },
      ];
    }

    if (section === "students") {
      return [
        { label: "User management", href: "/admin/students?tab=students" },
        { label: "Student Detail" },
      ];
    }

    if (section === "programs") {
      return [
        { label: "Programs", href: "/admin/programs" },
        { label: "Program Detail" },
      ];
    }

    if (section === "payments") {
      return [
        { label: "Payments", href: "/admin/payments" },
        { label: "Payment Detail" },
      ];
    }

    if (section === "consultations") {
      return [
        { label: "Consultations", href: "/admin/consultations" },
        { label: "Consultation Detail" },
      ];
    }

    if (section === "lessons") {
      return [
        { label: "Lessons", href: "/admin/lessons" },
        { label: "Lesson Detail" },
      ];
    }

    if (section === "activity") {
      return [
        { label: "Activity history", href: "/admin/activity" },
        { label: "Event Detail" },
      ];
    }

    return [{ label: sectionLabel }];
  };

  const crumbs = getBreadcrumbs();

  return (
    <header className="h-14 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-4 min-w-0 ml-10 lg:ml-0">
        <Breadcrumb>
          <BreadcrumbList className="flex-nowrap whitespace-nowrap">
            <BreadcrumbItem>
              <BreadcrumbLink
                render={<Link href="/admin" />}
                className="text-sm font-semibold text-slate-500 hover:text-slate-900"
              >
                Admin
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
        {/* <div className="hidden xl:block relative w-52">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search workspace..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
          />
        </div> */}

        <AdminNotificationBell />

        <HeaderPreferencesAndProfile portal="admin" />
      </div>
    </header>
  );
}
