export interface AssignmentFormState {
  title: string;
  courseId: string;
  topic: string;
  dueDate: string;
  maxPoints: number;
  referenceUrl: string;
  attachmentUrl: string;
  attachmentName: string;
  description: string;
}

export const ASSIGNMENT_TOPIC_OPTIONS = [
  "Homework",
  "Lab",
  "Quiz",
  "Project",
  "Reading",
  "Exam Prep",
] as const;

export const DEFAULT_ASSIGNMENT_FORM: AssignmentFormState = {
  title: "",
  courseId: "",
  topic: "Homework",
  dueDate: "",
  maxPoints: 100,
  referenceUrl: "",
  attachmentUrl: "",
  attachmentName: "",
  description: "",
};

export const INSTRUCTOR_ASSIGNMENTS_HEADER = {
  title: "Classwork & Assignments",
  subtitle:
    "Post assignments to your connected courses, track turned-in work, and return grades with feedback.",
  createButtonLabel: "Create Assignment",
  searchPlaceholder: "Search classwork title, instructions...",
  allCoursesLabel: "All My Courses",
  allTopicsLabel: "All Topics",
} as const;

export const INSTRUCTOR_ASSIGNMENTS_KPIS = [
  { key: "posted", label: "Posted Assignments", valueClass: "text-[#0B1E2B]" },
  { key: "submissions", label: "Student Submissions", valueClass: "text-amber-600" },
  { key: "graded", label: "Graded & Returned", valueClass: "text-[#0A5C4C]" },
] as const;

export const INSTRUCTOR_ASSIGNMENT_UPLOAD = {
  accept: "image/*,application/pdf,video/*,.doc,.docx,.ppt,.pptx,.zip",
  folder: "assignments",
  uploadPrompt: "Click to upload Video, PDF, or Image",
  uploadingPrompt: "Uploading file...",
  uploadHint: "MP4, WebM, PDF, PNG, JPG, DOCX up to 100MB",
} as const;

export const GRADING_FEEDBACK_PRESETS = [
  "Excellent work and clean structure!",
  "Good effort — please review edge cases.",
  "Well documented solution, keep it up!",
  "Needs revision — check instructions and resubmit.",
] as const;

export const INSTRUCTOR_ASSIGNMENT_DETAIL_COPY = {
  backHref: "/instructor/assignments",
  backLabel: "Back to Assignments",
  notFoundTitle: "Assignment Not Found",
  submissionsHeading: "Submissions",
  emptySubmissionsText: "No student submissions yet.",
  reviewLabel: "Review",
  submissionReviewTitle: "Submission Review",
  saveGradeLabel: "Save Grade",
  savingGradeLabel: "Saving...",
  savedToastText: "Saved to database",
} as const;
