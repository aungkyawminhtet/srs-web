import type { EnrollmentItem } from "@/lib/api/types";

export type AttendanceReportState = "Shared" | "Due soon" | "Overdue";

export interface LearnerAttendanceRow {
  _id: string;
  name: string;
  email: string;
  program: string;
  programId: string;
  tutor: string;
  attendance: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  practice: string;
  report: AttendanceReportState;
  status: EnrollmentItem["status"];
  note: string;
}

export const ATTENDANCE_PROGRESS_THRESHOLDS = {
  sharedMinPercent: 75,
  dueSoonMinPercent: 35,
  strongPracticePercent: 80,
  steadyPracticePercent: 50,
} as const;

export const ATTENDANCE_REPORT_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "Shared", label: "Shared" },
  { value: "Due soon", label: "Due soon" },
  { value: "Overdue", label: "Overdue" },
];

export const ATTENDANCE_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "approved", label: "Active (Approved)" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
];

export const ATTENDANCE_TABLE_HEADERS = [
  { key: "student", label: "Student", align: "left" as const },
  { key: "programTutor", label: "Program & Tutor", align: "left" as const },
  { key: "attendance", label: "Attendance", align: "left" as const },
  { key: "practice", label: "Practice Trend", align: "left" as const },
  { key: "report", label: "Report", align: "left" as const },
  { key: "actions", label: "Actions", align: "right" as const },
];

export function mapEnrollmentToAttendanceRow(
  item: EnrollmentItem
): LearnerAttendanceRow {
  const pct = Math.min(
    100,
    Math.max(0, Number(item.progressPercent ?? item.progress ?? 0))
  );
  const totalLessons = Number(item.totalLessons || 12);
  const completedLessons =
    item.completedLessons !== undefined
      ? Number(item.completedLessons)
      : Math.round((pct / 100) * totalLessons);

  let report: AttendanceReportState = "Due soon";
  if (
    item.status === "completed" ||
    pct >= ATTENDANCE_PROGRESS_THRESHOLDS.sharedMinPercent
  ) {
    report = "Shared";
  } else if (
    item.status === "rejected" ||
    (item.status === "approved" &&
      pct < ATTENDANCE_PROGRESS_THRESHOLDS.dueSoonMinPercent &&
      Boolean(item.notes?.toLowerCase().includes("overdue")))
  ) {
    report = "Overdue";
  }

  const practice =
    pct >= ATTENDANCE_PROGRESS_THRESHOLDS.strongPracticePercent
      ? `On track (${pct}%)`
      : pct >= ATTENDANCE_PROGRESS_THRESHOLDS.steadyPracticePercent
        ? `Steady (${pct}%)`
        : `Building (${pct}%)`;

  const programId =
    typeof item.programId === "string"
      ? item.programId
      : item.programId?._id || "";

  return {
    _id: item._id,
    name: item.studentName || "Student",
    email: item.studentEmail || "",
    program: item.programTitle || "Program",
    programId,
    tutor: item.advisorName || "Assigned Advisor",
    attendance: `${completedLessons} / ${totalLessons} sessions (${pct}%)`,
    progressPercent: pct,
    completedLessons,
    totalLessons,
    practice,
    report,
    status: item.status,
    note:
      item.notes ||
      `Enrolled in ${item.programTitle}. Current completion stands at ${pct}% (${completedLessons} of ${totalLessons} lessons).`,
  };
}

export const ATTENDANCE_CSV_HEADERS = [
  "Enrollment ID",
  "Student",
  "Email",
  "Program",
  "Tutor",
  "Attendance",
  "Progress (%)",
  "Practice Trend",
  "Report Status",
  "Enrollment Status",
  "Notes",
];

export function getAttendanceReportBadgeClass(
  report: AttendanceReportState
): string {
  if (report === "Shared") return "bg-emerald-100 text-emerald-800";
  if (report === "Overdue") return "bg-rose-100 text-rose-800";
  return "bg-amber-100 text-amber-800";
}
