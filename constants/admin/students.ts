import type { LucideIcon } from "lucide-react";
import { Award, BookOpen, CreditCard, FileCheck2 } from "lucide-react";
import {
  MANAGEABLE_ACCOUNT_ROLES,
  getAccountRoleMeta,
} from "@/lib/permissions";

export interface CreateUserFormState {
  name: string;
  email: string;
  phone: string;
  grade: string;
  password: string;
  avatar: string;
}

export type StudentDetailTabId =
  | "courses"
  | "certificates"
  | "payments"
  | "assignments";

export interface StudentDetailTabConfig {
  id: StudentDetailTabId;
  baseLabel: string;
  icon: LucideIcon;
}

export const AVAILABLE_GRADES = [
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
  "Grade 3 - 5 (Elementary)",
  "Grade 6 - 8 (Middle School)",
  "Grade 9 - 10 (High School)",
  "Grade 11 - 12 (Advanced)",
  "College Pathway",
];

export const ROLE_OPTIONS = MANAGEABLE_ACCOUNT_ROLES.map((r) => {
  const meta = getAccountRoleMeta(r);
  return {
    value: r,
    label: meta.label,
    description: meta.scopeSummary,
  };
});

export const USER_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

export const USER_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

export const ENROLLED_STUDENT_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending Payment" },
  { value: "certified", label: "Certified (100%)" },
  { value: "rejected", label: "Rejected" },
];

export const USER_ACCOUNTS_TABLE_HEADERS = [
  "Account",
  "Role",
  "ID / Grade",
  "Status",
  "Contact",
  "Actions",
] as const;

export const ENROLLED_STUDENTS_TABLE_HEADERS = [
  "Student",
  "Enrolled Courses",
  "Avg Progress",
  "Certificates",
  "Payments",
  "Actions",
] as const;

export const ACCESS_MATRIX_HEADERS = [
  "Capability",
  "Student",
  "Admin",
  "Coordinator",
  "Finance",
  "Content",
] as const;

export const USER_CSV_HEADERS = [
  "Index",
  "Account ID",
  "Full Name",
  "Email Address",
  "Role",
  "Status",
  "Phone",
  "Grade",
  "Registered Date",
];

export const ACCESS_MATRIX_ROWS = [
  {
    capability: "User management (Non-tutor accounts)",
    student: "Own profile",
    admin: "Full + Role manage",
    coordinator: "Manage students",
    finance: "View & lookup",
    content: "No access",
  },
  {
    capability: "Tutors, Lessons & Consultations",
    student: "Enrolled lessons",
    admin: "Full manage",
    coordinator: "Full manage",
    finance: "No access",
    content: "No access",
  },
  {
    capability: "Scheduling, Attendance & Communications",
    student: "View own",
    admin: "Full manage",
    coordinator: "Full manage",
    finance: "No access",
    content: "No access",
  },
  {
    capability: "Payments, Invoices & Receipt Approval",
    student: "Submit & view own",
    admin: "Full manage",
    coordinator: "No access",
    finance: "Approve / Reject",
    content: "No access",
  },
  {
    capability: "Programs, Subjects & Learning Content",
    student: "Browse & learn",
    admin: "Full publish",
    coordinator: "No access",
    finance: "No access",
    content: "Full publish",
  },
];

export const STUDENT_DEFAULTS = {
  defaultGrade: "Grade 8",
  defaultStatus: "active",
  fallbackStudentName: "Student",
  fallbackAdvisorLabel: "Assigned Advisor",
  fallbackFacultyLabel: "Academic Faculty",
  pageSize: 50,
} as const;

export const DEFAULT_CREATE_USER_FORM: CreateUserFormState = {
  name: "",
  email: "",
  phone: "",
  grade: STUDENT_DEFAULTS.defaultGrade,
  password: "",
  avatar: "",
};

export const createDefaultUserForm = (): CreateUserFormState => ({
  ...DEFAULT_CREATE_USER_FORM,
});

export const STUDENT_DETAIL_TABS: StudentDetailTabConfig[] = [
  { id: "courses", baseLabel: "Courses & Progress", icon: BookOpen },
  { id: "certificates", baseLabel: "Certificates", icon: Award },
  { id: "payments", baseLabel: "Payments", icon: CreditCard },
  { id: "assignments", baseLabel: "Assignments", icon: FileCheck2 },
];

export const STUDENTS_PAGE_SIZE = STUDENT_DEFAULTS.pageSize;
