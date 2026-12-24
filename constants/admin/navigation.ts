import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Calendar,
  Users,
  GraduationCap,
  MessageSquare,
  BookOpen,
  BookMarked,
  CreditCard,
  BarChart3,
  CalendarClock,
  CheckSquare,
  Mail,
  Trophy,
  History,
  Settings,
} from "lucide-react";
import { SITE_BRAND } from "@/constants/site";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const ADMIN_BRAND_TITLE = SITE_BRAND.name;

export const ADMIN_NAV_SECTIONS = {
  workspace: "Workspace",
  management: "Management",
} as const;

export const ADMIN_WORKSPACE_NAV: AdminNavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "User management", href: "/admin/students", icon: Users },
  { label: "Tutors", href: "/admin/tutors", icon: GraduationCap },
  { label: "Lessons", href: "/admin/lessons", icon: Calendar },
  { label: "Programs", href: "/admin/programs", icon: BookOpen },
  { label: "Subjects", href: "/admin/subjects", icon: BookMarked },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Consultations", href: "/admin/consultations", icon: MessageSquare },
  { label: "Reports", href: "/admin/reports", icon: BarChart3 },
];

export const ADMIN_MANAGE_NAV: AdminNavItem[] = [
  { label: "Scheduling", href: "/admin/scheduling", icon: CalendarClock },
  { label: "Activities & contact", href: "/admin/platform-activities", icon: Trophy },
  { label: "Attendance & progress", href: "/admin/attendance", icon: CheckSquare },
  { label: "Communications", href: "/admin/communications", icon: Mail },
  { label: "Activity history", href: "/admin/activity", icon: History },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];
