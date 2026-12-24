export interface ScheduleDayDefinition {
  index: number;
  short: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
  full: string;
}

export interface ScheduleFormState {
  id?: string;
  programId: string;
  courseCode: string;
  courseTitle: string;
  tutorId: string;
  tutorName: string;
  dayIndex: number;
  startTime: string;
  endTime: string;
  section: string;
  teachingType: "LECT" | "LAB" | "TUTORIAL";
  buildingRoom: string;
  status: "scheduled" | "completed" | "cancelled";
}

export const SCHEDULE_DAYS: ScheduleDayDefinition[] = [
  { index: 1, short: "Mon", full: "Monday" },
  { index: 2, short: "Tue", full: "Tuesday" },
  { index: 3, short: "Wed", full: "Wednesday" },
  { index: 4, short: "Thu", full: "Thursday" },
  { index: 5, short: "Fri", full: "Friday" },
  { index: 6, short: "Sat", full: "Saturday" },
  { index: 7, short: "Sun", full: "Sunday" },
];

export const SCHEDULE_TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

export const SCHEDULE_TEACHING_TYPES: Array<{
  value: "LECT" | "LAB" | "TUTORIAL";
  label: string;
}> = [
  { value: "LECT", label: "LECT (Lecture)" },
  { value: "LAB", label: "LAB (Hands-on Lab)" },
  { value: "TUTORIAL", label: "TUTORIAL (1:1 / Small Group)" },
];

export const SCHEDULE_STATUS_OPTIONS: Array<{
  value: "scheduled" | "completed" | "cancelled";
  label: string;
}> = [
  { value: "scheduled", label: "Scheduled" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export const SCHEDULE_DEFAULT_SECTIONS = ["SEC-1", "SEC-2", "SEC-3", "WEEKEND"];

export const SCHEDULE_TABLE_HEADERS = [
  { key: "course", label: "Program / Course", align: "left" as const },
  { key: "dayTime", label: "Day & Time", align: "left" as const },
  { key: "instructor", label: "Instructor", align: "left" as const },
  { key: "typeSection", label: "Type & Section", align: "left" as const },
  { key: "room", label: "Room", align: "left" as const },
  { key: "actions", label: "Actions", align: "right" as const },
];

export function createBlankScheduleForm(): ScheduleFormState {
  return {
    programId: "",
    courseCode: "",
    courseTitle: "",
    tutorId: "",
    tutorName: "",
    dayIndex: 1,
    startTime: "",
    endTime: "",
    section: "",
    teachingType: "LECT",
    buildingRoom: "",
    status: "scheduled",
  };
}

export function extractScheduleRefId(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
}

export function parseTimeToHours(timeStr: string): number {
  const cleaned = String(timeStr || "10:00").replace(".", ":");
  const [hStr, mStr] = cleaned.split(":");
  const h = parseInt(hStr || "10", 10);
  const m = parseInt(mStr || "0", 10);
  return (Number.isNaN(h) ? 10 : h) + (Number.isNaN(m) ? 0 : m / 60);
}
