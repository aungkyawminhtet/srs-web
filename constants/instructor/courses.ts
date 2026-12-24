export type ModuleStatus = "pending" | "in_progress" | "completed";

export interface SyllabusModuleItem {
  moduleNumber?: number;
  title: string;
  description?: string;
  desc?: string;
  hours?: number;
  status?: ModuleStatus;
}

export const INSTRUCTOR_COURSES_HEADER = {
  title: "My Courses",
  subtitle: "Programs connected to your instructor profile.",
  searchPlaceholder: "Search title, subject, grade...",
  allSubjectsLabel: "All Subjects",
} as const;

export const INSTRUCTOR_COURSES_TABLE_HEADERS = [
  { label: "Course", align: "left" },
  { label: "Subject", align: "left" },
  { label: "Students", align: "left" },
  { label: "Grades", align: "left" },
  { label: "Modules", align: "left" },
  { label: "Actions", align: "right" },
] as const;

export const INSTRUCTOR_COURSES_EMPTY_STATE = {
  title: "No courses assigned yet",
  description:
    "Courses connected to your instructor account by Admin will appear here.",
} as const;

export const MODULE_STATUS_OPTIONS: Array<{
  value: ModuleStatus;
  label: string;
  activeClass: string;
}> = [
  {
    value: "pending",
    label: "Pending",
    activeClass: "bg-slate-100 text-slate-700 border-slate-300",
  },
  {
    value: "in_progress",
    label: "In Progress",
    activeClass: "bg-sky-50 text-sky-700 border-sky-300",
  },
  {
    value: "completed",
    label: "Completed",
    activeClass: "bg-emerald-50 text-emerald-700 border-emerald-300",
  },
];

export const COURSE_SYLLABUS_EDITOR_COPY = {
  backHref: "/instructor/courses",
  notFoundTitle: "Course Not Found",
  backLabel: "Back to Courses",
  publicPageLabel: "Public Page",
  addModuleLabel: "Add Module",
  editModuleLabel: "Edit Module",
  progressTitle: "Program Completion Progress",
  certificatesIssuedBadge: "Certificates Issued",
  emptyModulesTitle: "No syllabus modules yet",
  emptyModulesDescription:
    'Click "Add Module" to build the curriculum breakdown displayed on the public program page.',
  allCompletedNotice:
    "All modules completed! Certificates issued to approved students.",
} as const;
