/**
 * Admin Workspace Role Hierarchy & Module Access Control
 *
 * Hierarchy:
 * 1. Administrator (`admin`)            — Full organization & account role management
 * 2. Academic Coordinator (`coordinator`) — Students, Tutors, Lessons, Scheduling, Attendance & Messages
 * 3. Finance Manager (`finance_manager`)  — Payments, Invoices, Financial Reports & Student Lookup
 * 4. Content Manager (`content_manager`)  — Programs, Subjects, Learning Content & Website Content
 */

export type StaffRole =
  | "admin"
  | "coordinator"
  | "finance_manager"
  | "content_manager";

export const ADMIN_WORKSPACE_ROLES: readonly StaffRole[] = [
  "admin",
  "coordinator",
  "finance_manager",
  "content_manager",
] as const;

export interface StaffRoleDefinition {
  role: StaffRole;
  label: string;
  shortLabel: string;
  tag: string;
  levelLabel: string;
  badgeClass: string;
  description: string;
  scopeSummary: string;
  moduleBadges: string[];
  allowedPaths: readonly string[];
}

export const STAFF_ROLE_DEFINITIONS: Record<StaffRole, StaffRoleDefinition> = {
  admin: {
    role: "admin",
    label: "Administrator",
    shortLabel: "Admin",
    tag: "ADMIN",
    levelLabel: "Level 1 · Full Access",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description:
      "Full authority across academic operations, finance, curriculum, website, audit logs, and staff role management.",
    scopeSummary: "All 17 modules + Staff Role Management",
    moduleBadges: [
      "All Modules",
      "User management",
      "Payments",
      "Programs & Subjects",
      "Tutors",
      "Audit Logs",
    ],
    allowedPaths: ["*"],
  },
  coordinator: {
    role: "coordinator",
    label: "Academic Coordinator",
    shortLabel: "Coordinator",
    tag: "COORDINATOR",
    levelLabel: "Level 2 · Academic Operations",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
    description:
      "Manages student & family accounts, tutor roster, scheduled lessons, consultations, attendance, and communications.",
    scopeSummary: "Students, Tutors, Lessons, Scheduling & Attendance",
    moduleBadges: [
      "Overview",
      "Lessons",
      "User management",
      "Tutors",
      "Consultations",
      "Scheduling",
      "Attendance",
      "Communications",
    ],
    allowedPaths: [
      "/admin",
      "/admin/lessons",
      "/admin/students",
      "/admin/tutors",
      "/admin/consultations",
      "/admin/scheduling",
      "/admin/attendance",
      "/admin/communications",
      "/admin/settings",
    ],
  },
  finance_manager: {
    role: "finance_manager",
    label: "Finance Manager",
    shortLabel: "Finance",
    tag: "FINANCE",
    levelLabel: "Level 2 · Billing & Revenue",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description:
      "Verifies tuition payment slips, approves or rejects enrollment invoices, reviews financial reports, and checks student enrollments.",
    scopeSummary: "Payments, Invoices, Reports & Student Lookup",
    moduleBadges: [
      "Overview",
      "Payments",
      "Reports",
      "Students (Read)",
      "Settings",
    ],
    allowedPaths: [
      "/admin",
      "/admin/payments",
      "/admin/reports",
      "/admin/students",
      "/admin/settings",
    ],
  },
  content_manager: {
    role: "content_manager",
    label: "Content Manager",
    shortLabel: "Content",
    tag: "CONTENT",
    levelLabel: "Level 2 · Curriculum & Content",
    badgeClass: "bg-violet-100 text-violet-800 border-violet-200",
    description:
      "Authors and publishes academic programs, subject disciplines, and learning library worksheets.",
    scopeSummary: "Programs, Subjects & Learning Content",
    moduleBadges: [
      "Overview",
      "Programs",
      "Subjects",
      "Learning content",
      "Activities & contact",
      "Family resources",
      "Settings",
    ],
    allowedPaths: [
      "/admin",
      "/admin/programs",
      "/admin/subjects",
      "/admin/content",
      "/admin/learning-content",
      "/admin/platform-activities",
      "/admin/family-resources",
      "/admin/settings",
    ],
  },
};

export type ManageableAccountRole = "student" | StaffRole;

export const MANAGEABLE_ACCOUNT_ROLES: readonly ManageableAccountRole[] = [
  "student",
  "admin",
  "coordinator",
  "finance_manager",
  "content_manager",
] as const;

export interface AccountRoleMeta {
  role: ManageableAccountRole;
  label: string;
  shortLabel: string;
  levelLabel: string;
  badgeClass: string;
  description: string;
  scopeSummary: string;
  moduleBadges: string[];
}

export const STUDENT_ROLE_META: AccountRoleMeta = {
  role: "student",
  label: "Student",
  shortLabel: "Student",
  levelLabel: "Default Registered Account",
  badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  description:
    "Default role assigned to every newly registered account. Accesses the student learning dashboard, enrolled courses, schedule, assignments, and billing.",
  scopeSummary: "Student Portal (My Learning, Schedule, Assignments & Billing)",
  moduleBadges: ["Student Dashboard", "My Learning", "Schedule", "Assignments", "Library", "Billing"],
};

export function getAccountRoleMeta(role?: string | null): AccountRoleMeta {
  const normalized = (role || "student").toLowerCase();
  if (normalized === "student") {
    return STUDENT_ROLE_META;
  }
  if (normalized in STAFF_ROLE_DEFINITIONS) {
    return STAFF_ROLE_DEFINITIONS[normalized as StaffRole];
  }
  return STUDENT_ROLE_META;
}

export function isAdminWorkspaceRole(role?: string | null): boolean {
  if (!role) return false;
  const normalized = role.toLowerCase();
  return (
    normalized === "owner" ||
    ADMIN_WORKSPACE_ROLES.includes(normalized as StaffRole)
  );
}

export function getStaffRoleMeta(role?: string | null): StaffRoleDefinition {
  const normalized = (role || "admin").toLowerCase();
  if (normalized in STAFF_ROLE_DEFINITIONS) {
    return STAFF_ROLE_DEFINITIONS[normalized as StaffRole];
  }
  return STAFF_ROLE_DEFINITIONS.admin;
}

export const SUB_ADMIN_ROLES: readonly StaffRole[] = [
  "coordinator",
  "finance_manager",
  "content_manager",
] as const;

export function isSubAdminRole(role?: string | null): role is StaffRole {
  if (!role) return false;
  return SUB_ADMIN_ROLES.includes(role.toLowerCase() as StaffRole);
}

export function canAccessAdminPath(
  role: string | undefined | null,
  pathname: string
): boolean {
  const normalized = (role || "admin").toLowerCase();
  if (normalized === "admin" || normalized === "owner") {
    return true;
  }
  // Only restrict sub-admin roles; if a leftover student/tutor localStorage key exists while NextAuth allowed /admin, treat as admin
  if (!isSubAdminRole(normalized)) {
    return true;
  }

  const def = STAFF_ROLE_DEFINITIONS[normalized];
  if (def.allowedPaths.includes("*")) return true;

  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  return def.allowedPaths.some((allowed) => {
    if (allowed === "/admin") {
      return cleanPath === "/admin";
    }
    return cleanPath === allowed || cleanPath.startsWith(`${allowed}/`);
  });
}
