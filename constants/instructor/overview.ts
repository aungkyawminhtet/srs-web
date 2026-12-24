import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Calendar,
  FileCheck2,
  Users,
} from "lucide-react";

export interface InstructorKpiMeta {
  key: "courses" | "students" | "schedules" | "assignments";
  label: string;
  href: string;
  icon: LucideIcon;
}

export const INSTRUCTOR_OVERVIEW_HEADER = {
  title: "Overview",
  coursesLabel: "My Courses",
  coursesHref: "/instructor/courses",
  postAssignmentLabel: "Post Assignment",
  postAssignmentHref: "/instructor/assignments",
} as const;

export const INSTRUCTOR_DAY_NAMES: Record<number, string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

export const INSTRUCTOR_KPI_META: InstructorKpiMeta[] = [
  {
    key: "courses",
    label: "My Courses",
    href: "/instructor/courses",
    icon: BookOpen,
  },
  {
    key: "students",
    label: "Enrolled Students",
    href: "/instructor/messages",
    icon: Users,
  },
  {
    key: "schedules",
    label: "Scheduled Classes",
    href: "/instructor/courses",
    icon: Calendar,
  },
  {
    key: "assignments",
    label: "Assignments",
    href: "/instructor/assignments",
    icon: FileCheck2,
  },
];

export const INSTRUCTOR_OVERVIEW_EMPTY_PROGRAMS = {
  title: "No programs connected to your instructor account yet",
  description:
    "Once an administrator connects your account to a Program in Admin → Tutors, your courses, schedules, enrolled students, and assignments will appear here automatically.",
} as const;

export const INSTRUCTOR_SCHEDULED_CLASSES_CONFIG = {
  title: "My Scheduled Classes",
  headers: ["Course", "Schedule", "Room"] as const,
  emptyText: "No scheduled classes yet.",
} as const;

export const INSTRUCTOR_RECENT_ASSIGNMENTS_CONFIG = {
  title: "Recent Assignments",
  openAllLabel: "Open Classwork",
  openAllHref: "/instructor/assignments",
  headers: ["Assignment", "Turned In", "Due"] as const,
  emptyText: "No assignments posted yet.",
} as const;
