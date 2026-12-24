export const MY_LEARNING_HEADER = {
  title: "My learning",
  ctaLabel: "Enroll Course",
  ctaHref: "/dashboard/enrollment",
  searchPlaceholder: "Search course or advisor...",
} as const;

export const MY_LEARNING_STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

export const MY_LEARNING_TABLE_HEADERS = [
  { label: "Program", align: "left" },
  { label: "Subject", align: "left" },
  { label: "Advisor", align: "left" },
  { label: "Progress", align: "left" },
  { label: "Status", align: "left" },
  { label: "Actions", align: "right" },
] as const;

export const MY_LEARNING_EMPTY_STATE = {
  message: "No enrolled courses found.",
  ctaLabel: "Enroll in a program →",
  ctaHref: "/dashboard/enrollment",
} as const;

export const SYLLABUS_MODULE_STATUS_LABELS: Record<
  "completed" | "in_progress" | "pending",
  { label: string; badgeClass: string }
> = {
  completed: {
    label: "Completed",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  in_progress: {
    label: "In Progress",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  pending: {
    label: "Pending",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export const COURSE_WORKSPACE_LABELS = {
  backLabel: "Back to My Learning",
  backHref: "/dashboard/my-learning",
  notFoundTitle: "Enrolled Course Not Found",
  notFoundDescription:
    "We could not find this course enrollment record in your student workspace.",
  syllabusHeading: "Course Syllabus & Progress",
  noSyllabusText: "Syllabus modules will appear here once published by your instructor.",
  assignmentsHeading: "Course Assignments",
  noAssignmentsText: "No assignments have been posted for this course yet.",
  materialsHeading: "Learning Materials",
  noMaterialsText: "No learning resources uploaded for this course yet.",
} as const;
