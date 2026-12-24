export interface CreateLessonFormState {
  programId: string;
  courseCode: string;
  courseTitle: string;
  dayIndex: number;
  startTime: string;
  endTime: string;
  section: string;
  teachingType: "LECT" | "LAB";
  buildingRoom: string;
  tutorName: string;
}

export const DAYS_OPTIONS = [
  { index: 1, label: "Monday", short: "Mo 16 Nov" },
  { index: 2, label: "Tuesday", short: "Tu 17 Nov" },
  { index: 3, label: "Wednesday", short: "We 18 Nov" },
  { index: 4, label: "Thursday", short: "Th 19 Nov" },
  { index: 5, label: "Friday", short: "Fr 20 Nov" },
  { index: 6, label: "Saturday", short: "Sa 21 Nov" },
  { index: 7, label: "Sunday", short: "Su 22 Nov" },
];

export const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const LESSON_TEACHING_TYPE_FILTER_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "LECT", label: "Lecture (LECT)" },
  { value: "LAB", label: "Lab (LAB)" },
];

export const LESSON_TEACHING_TYPE_OPTIONS = [
  { value: "LECT", label: "Lecture (LECT)" },
  { value: "LAB", label: "Lab / Practical (LAB)" },
];

export const LESSON_STATUS_OPTIONS = [
  { value: "scheduled", label: "Scheduled" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export const LESSON_HOUR_OPTIONS = Array.from({ length: 14 }, (_, idx) => {
  const hour = idx + 8;
  const formatted = `${String(hour).padStart(2, "0")}:00`;
  return { value: formatted, label: formatted };
});

export const LESSONS_TABLE_HEADERS = [
  "Lesson",
  "Day & Time",
  "Tutor",
  "Room",
  "Type",
  "Actions",
] as const;

export const DEFAULT_LESSON_FORM: CreateLessonFormState = {
  programId: "",
  courseCode: "",
  courseTitle: "",
  dayIndex: 1,
  startTime: "",
  endTime: "",
  section: "",
  teachingType: "LECT",
  buildingRoom: "",
  tutorName: "",
};

export const createDefaultLessonForm = (): CreateLessonFormState => ({
  ...DEFAULT_LESSON_FORM,
});

export const LESSON_DEFAULTS = {
  fallbackHour: 9,
  fallbackDurationHours: 2,
  fallbackSection: "1",
  fallbackRoom: "Online Room",
  fallbackClassroomLabel: "Online Classroom",
  fallbackTutorName: "Academic Tutor",
  fallbackAssignedTutorLabel: "Assigned Tutor",
  fallbackStatus: "scheduled",
  fallbackCodePrefix: "CRS",
  pageSize: 50,
} as const;
