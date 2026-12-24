import type { LucideIcon } from "lucide-react";
import {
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
} from "lucide-react";
import { SITE_BRAND } from "@/constants/site";

export interface DashboardNavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const STUDENT_SIDEBAR_CONFIG = {
  brandName: SITE_BRAND.name,
  brandHref: "/",
  workspaceLabel: "Student Workspace",
} as const;

export const STUDENT_SIDEBAR_NAV_ITEMS: DashboardNavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    name: "My learning",
    href: "/dashboard/my-learning",
    icon: GraduationCap,
  },
  {
    name: "Schedule",
    href: "/dashboard/schedule",
    icon: Calendar,
  },
  {
    name: "Assignments",
    href: "/dashboard/assignments",
    icon: FileCheck2,
  },
  {
    name: "Messages",
    href: "/dashboard/messages",
    icon: MessageSquare,
  },
  {
    name: "Learning library",
    href: "/dashboard/library",
    icon: Library,
  },
  {
    name: "Enrollment",
    href: "/dashboard/enrollment",
    icon: PlusCircle,
  },
  {
    name: "Billing",
    href: "/dashboard/billing",
    icon: CreditCard,
  },
  {
    name: "My profile",
    href: "/dashboard/profile",
    icon: User,
  },
  {
    name: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
  {
    name: "Help",
    href: "/dashboard/help",
    icon: HelpCircle,
  },
];
