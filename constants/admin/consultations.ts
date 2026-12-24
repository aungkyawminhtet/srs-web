export interface ConsultationFormState {
  fullName: string;
  email: string;
  phone: string;
  grade: string;
  programTitle: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
}

export const CONSULTATION_STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "complete", label: "Complete" },
];

export const CONSULTATION_GRADE_OPTIONS = [
  "Grades K–4 (Elementary)",
  "Grades 5–6 (Upper elementary)",
  "Grades 7–8 (Middle school)",
  "Grade 9 (High school)",
  "Grade 10 (High school)",
  "Grade 11 (High school)",
  "Grade 12 (High school)",
  "College Pathway",
];

export const CONSULTATION_TIME_OPTIONS = [
  "9:00 AM",
  "10:30 AM",
  "1:00 PM",
  "2:30 PM",
  "4:00 PM",
  "5:30 PM",
  "7:00 PM",
];

export const CONSULTATION_TABLE_HEADERS = [
  { key: "applicant", label: "Applicant", align: "left" as const },
  { key: "contact", label: "Contact", align: "left" as const },
  { key: "programGrade", label: "Program & Grade", align: "left" as const },
  { key: "schedule", label: "Schedule", align: "left" as const },
  { key: "status", label: "Status", align: "left" as const },
  { key: "actions", label: "Actions", align: "right" as const },
];

export const DEFAULT_CONSULTATION_PROGRAM = "General Consultation";

export function createDefaultConsultationForm(
  defaultProgramTitle = ""
): ConsultationFormState {
  return {
    fullName: "",
    email: "",
    phone: "",
    grade: "Grade 9 (High school)",
    programTitle: defaultProgramTitle,
    preferredDate: new Date().toISOString().slice(0, 10),
    preferredTime: "4:00 PM",
    notes: "",
  };
}

export const CONSULTATION_LABELS = {
  pageTitle: "Consultations",
  searchPlaceholder: "Search name, phone, email, program...",
  emptyState: "No consultation requests found.",
  kpiTotal: "Total Requests",
  kpiPending: "Pending",
  kpiComplete: "Complete",
} as const;
