export type StudentAssignmentStatus = "assigned" | "turned_in" | "graded";

export const ASSIGNMENTS_PAGE_HEADER = {
  title: "Classwork & Assignments",
  subtitle:
    "View assignments posted for your enrolled courses, download materials, and turn in work.",
  searchPlaceholder: "Search assignment, course, topic...",
} as const;

export const ASSIGNMENT_STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Assigned (To Do)" },
  { value: "submitted", label: "Turned In / Graded" },
];

export const ASSIGNMENT_STATUS_BADGE_CLASSES: Record<
  StudentAssignmentStatus,
  string
> = {
  graded: "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold",
  turned_in: "bg-sky-50 text-sky-800 border-sky-200 font-bold",
  assigned: "bg-amber-50 text-amber-800 border-amber-200 font-bold",
};

export const ASSIGNMENTS_EMPTY_STATE = {
  title: "No assignments yet",
  description:
    "Assignments posted by your instructors for enrolled courses will appear here.",
  ctaLabel: "Browse & Enroll in Programs →",
  ctaHref: "/dashboard/enrollment",
} as const;

export const SUBMISSION_UPLOAD_CONFIG = {
  accept: "image/*,application/pdf,video/*,.doc,.docx,.ppt,.pptx,.zip",
  folder: "submissions",
  uploadLabel: "Click to upload Video, PDF, or Image",
  uploadingLabel: "Uploading file...",
  reuploadLabel: "Re-upload",
  removeLabel: "Remove",
  solutionLinkLabel: "Solution Link",
  solutionLinkPlaceholder: "Enter link",
  fileLabel: "Attach File or Screenshot (Video, PDF, Image)",
  notesLabel: "Private Note to Instructor",
  notesPlaceholder: "Enter note",
  turnInLabel: "Turn In",
  turningInLabel: "Turning in...",
  successMessage: "Turned in to your instructor!",
} as const;

export const ASSIGNMENT_DETAIL_LABELS = {
  backLabel: "Back to Assignments",
  backHref: "/dashboard/assignments",
  notFoundTitle: "Assignment Not Found",
  notFoundDescription: "This assignment is unavailable or no longer assigned.",
  instructionsTitle: "Instructions & Reference Materials",
  noInstructionsText: "No additional written instructions provided by the instructor.",
  submissionTitle: "Your Work & Submission",
} as const;
