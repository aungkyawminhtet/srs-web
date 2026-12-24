import type { LucideIcon } from "lucide-react";
import {
  GraduationCap,
  Calendar,
  FileCheck2,
  CheckCircle2,
} from "lucide-react";

export interface DashboardKpiMeta {
  key: "courses" | "schedules" | "pendingAssignments" | "completedWork";
  label: string;
  href: string;
  icon: LucideIcon;
}

export const DASHBOARD_OVERVIEW_HEADER = {
  title: "Dashboard",
  subtitle: "Track your active courses, upcoming weekly classes, and pending classwork.",
  ctaLabel: "Enroll Course",
  ctaHref: "/dashboard/enrollment",
} as const;

export const DASHBOARD_KPI_META: DashboardKpiMeta[] = [
  {
    key: "courses",
    label: "Enrolled Courses",
    href: "/dashboard/my-learning",
    icon: GraduationCap,
  },
  {
    key: "schedules",
    label: "Scheduled Classes",
    href: "/dashboard/schedule",
    icon: Calendar,
  },
  {
    key: "pendingAssignments",
    label: "Pending Assignments",
    href: "/dashboard/assignments",
    icon: FileCheck2,
  },
  {
    key: "completedWork",
    label: "Completed Work",
    href: "/dashboard/assignments",
    icon: CheckCircle2,
  },
];

export const ACTIVE_COURSES_CARD_CONFIG = {
  title: "My Courses",
  viewAllLabel: "View all",
  viewAllHref: "/dashboard/my-learning",
  headers: ["Program", "Advisor", "Status"] as const,
  emptyText: "No enrolled courses yet.",
  emptyCtaLabel: "Enroll now →",
  emptyCtaHref: "/dashboard/enrollment",
  defaultAdvisorLabel: "Assigned Advisor",
} as const;

export const UPCOMING_SCHEDULE_CARD_CONFIG = {
  title: "Upcoming Schedule",
  viewAllLabel: "Full timetable",
  viewAllHref: "/dashboard/schedule",
  headers: ["Course", "Day & Time", "Room"] as const,
  emptyText: "No weekly classes scheduled yet.",
} as const;

export const OVERVIEW_ASSIGNMENTS_CARD_CONFIG = {
  title: "Assignments",
  viewAllLabel: "Open all",
  viewAllHref: "/dashboard/assignments",
  headers: ["Task", "Due", "Status"] as const,
  emptyText: "No assignments posted yet.",
} as const;

export const OVERVIEW_DAY_LABELS: Record<number, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
};
