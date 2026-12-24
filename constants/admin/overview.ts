import type { LucideIcon } from "lucide-react";
import { Users, GraduationCap, BookOpen, BookMarked } from "lucide-react";

export type OverviewKpiKey = "students" | "tutors" | "programs" | "subjects";

export interface OverviewKpiConfig {
  key: OverviewKpiKey;
  label: string;
  href: string;
  icon: LucideIcon;
}

export const OVERVIEW_LABELS = {
  title: "Overview",
  recentEnrollmentsTitle: "Recent Enrollments",
  viewAllLabel: "View all",
  searchPlaceholder: "Search student or program...",
  emptyEnrollmentsText: "No student enrollments recorded yet.",
  fallbackStudentName: "Student",
  staffDirectoryTitle: "Staff & Role Directory",
} as const;

export const OVERVIEW_KPI_CONFIGS: OverviewKpiConfig[] = [
  {
    key: "students",
    label: "Students",
    href: "/admin/students",
    icon: Users,
  },
  {
    key: "tutors",
    label: "Tutors",
    href: "/admin/tutors",
    icon: GraduationCap,
  },
  {
    key: "programs",
    label: "Programs",
    href: "/admin/programs",
    icon: BookOpen,
  },
  {
    key: "subjects",
    label: "Subjects",
    href: "/admin/subjects",
    icon: BookMarked,
  },
];

export const OVERVIEW_ENROLLMENT_STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

export const OVERVIEW_ROLE_FILTER_OPTIONS = [
  { value: "all", label: "All Roles" },
  { value: "admin", label: "Administrator" },
  { value: "coordinator", label: "Academic Coordinator" },
  { value: "finance_manager", label: "Finance Manager" },
  { value: "content_manager", label: "Content Manager" },
];

export const OVERVIEW_ENROLLMENTS_TABLE_HEADERS = [
  "Student",
  "Program",
  "Method",
  "Status",
] as const;

export const OVERVIEW_STAFF_TABLE_HEADERS = [
  "Staff Member",
  "Role",
  "Email",
  "Status",
] as const;

export const OVERVIEW_DEFAULT_PAGE_SIZE = 50;
