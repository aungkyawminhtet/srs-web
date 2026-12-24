import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  LayoutDashboard,
  FileCheck2,
  MessageSquare,
} from "lucide-react";
import { SITE_BRAND } from "@/constants/site";

export interface InstructorNavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const INSTRUCTOR_SIDEBAR_CONFIG = {
  brandName: SITE_BRAND.name,
  brandHref: "/instructor",
  roleBadgeLabel: "Instructor",
  workspaceLabel: "Workspace",
} as const;

export const INSTRUCTOR_SIDEBAR_NAV_ITEMS: InstructorNavItem[] = [
  {
    name: "Overview",
    href: "/instructor",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    name: "Courses",
    href: "/instructor/courses",
    icon: BookOpen,
  },
  {
    name: "Assignments",
    href: "/instructor/assignments",
    icon: FileCheck2,
  },
  {
    name: "Messages",
    href: "/instructor/messages",
    icon: MessageSquare,
  },
];
