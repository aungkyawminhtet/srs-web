export interface ScheduleDayMeta {
  index: number;
  name: string;
  day: string;
  month: string;
  fullDate: string;
}

export const SCHEDULE_PAGE_HEADER = {
  title: "Schedule",
  exportLabel: "Export PDF",
} as const;

export const SCHEDULE_EMPTY_STATE = {
  title: "No scheduled classes yet",
  description:
    "Once you enroll in a program, its weekly class sessions scheduled by your academy will appear here automatically.",
  ctaLabel: "Enroll in a Program →",
  ctaHref: "/dashboard/enrollment",
} as const;

export const SCHEDULE_TIME_SLOTS = [
  "08.00",
  "09.00",
  "10.00",
  "11.00",
  "12.00",
  "13.00",
  "14.00",
  "15.00",
  "16.00",
  "17.00",
  "18.00",
  "7:00 PM",
  "20.00",
  "21.00",
] as const;

export const SCHEDULE_DAYS: ScheduleDayMeta[] = [
  { index: 1, name: "Mo", day: "16", month: "Nov", fullDate: "Monday, 16 Nov 2026" },
  { index: 2, name: "Tu", day: "17", month: "Nov", fullDate: "Tuesday, 17 Nov 2026" },
  { index: 3, name: "We", day: "18", month: "Nov", fullDate: "Wednesday, 18 Nov 2026" },
  { index: 4, name: "Th", day: "19", month: "Nov", fullDate: "Thursday, 19 Nov 2026" },
  { index: 5, name: "Fr", day: "20", month: "Nov", fullDate: "Friday, 20 Nov 2026" },
  { index: 6, name: "Sa", day: "21", month: "Nov", fullDate: "Saturday, 21 Nov 2026" },
  { index: 7, name: "Su", day: "22", month: "Nov", fullDate: "Sunday, 22 Nov 2026" },
];

export const TEACHING_TYPE_BADGES: Record<
  string,
  { label: string; className: string }
> = {
  LECT: {
    label: "Lecture",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
  LAB: {
    label: "Practical Lab",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  TUTORIAL: {
    label: "Tutorial",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

export const LESSON_DETAIL_LABELS = {
  backLabel: "Back to Schedule",
  backHref: "/dashboard/schedule",
  notFoundTitle: "Scheduled Lesson Not Found",
  notFoundDescription: "This scheduled session could not be located.",
  joinRoomLabel: "Join Live Room",
  workspaceLabel: "Open My Learning",
  workspaceHref: "/dashboard/my-learning",
} as const;
