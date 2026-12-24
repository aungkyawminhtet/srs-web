export type ProgramGradeCategoryId = "all" | "elementary" | "middle" | "high";

export interface ProgramGradeCategoryOption {
  id: ProgramGradeCategoryId;
  label: string;
}

export interface ProgramFormatFilterOption {
  value: string;
  label: string;
}

export const PROGRAMS_HERO = {
  eyebrow: "A path for every learner",
  title: "Meet their needs. Feed their curiosity.",
  description:
    "Extra help, a new challenge, or a future taking shape—let's find their next step. Explore live K-12 tutoring and enrichment at your child's pace.",
  searchPlaceholder: "Search a subject, skill or program",
  loadingCountText: "Loading programs from database...",
  countSuffix: "Live online • Materials included",
  gradeRangeDisclaimer:
    "Grade ranges are a guide. We'll recommend a starting point based on your child's needs, not just their age.",
} as const;

export const PROGRAM_GRADE_CATEGORIES: ProgramGradeCategoryOption[] = [
  { id: "all", label: "All programs" },
  { id: "elementary", label: "Elementary" },
  { id: "middle", label: "Middle school" },
  { id: "high", label: "High school" },
];

export const PROGRAM_FORMAT_OPTIONS: ProgramFormatFilterOption[] = [
  { value: "all", label: "Format: All formats" },
  { value: "1:1", label: "One-to-one" },
  { value: "group", label: "Small group" },
];

export const PROGRAMS_EMPTY_STATES = {
  noPublishedTitle: "No Programs Published Yet",
  noPublishedDescription:
    "New programs created and published in the Admin Dashboard will appear here automatically.",
  noMatchTitle: "No Programs Match Your Filters",
  noMatchDescription:
    'Try clearing your search query or selecting "All programs" above.',
  resetButtonLabel: "Reset Filters",
} as const;

export const PROGRAMS_DELIVERY_FORMATS = {
  eyebrow: "Their pace. Their place.",
  title: "Different ways to find their stride.",
  description:
    "Real-time support from a real person, wherever your child learns best.",
  oneToOne: {
    title: "One-to-one tutoring",
    description:
      "A dedicated tutor, a personalized plan and room for every question. Adapt the lesson to current schoolwork and individual goals.",
    tagline: "Built around your child",
  },
  smallGroup: {
    title: "Small-group learning",
    description:
      "Shared discoveries with 3–5 students at a similar level. Space to collaborate, explain ideas and learn from each other.",
    tagline: "A small circle. A shared spark.",
  },
} as const;

export const PROGRAM_DETAIL_LABELS = {
  backToPrograms: "All programs",
  notFoundTitle: "Program Not Found",
  notFoundDescription:
    "This program may have been removed or is not currently published.",
  backButtonLabel: "Back to all programs",
  masteryHeading: "What students will master:",
  enrollCtaLabel: "Enroll in program",
  consultationCtaLabel: "Book a free consultation",
  curriculumEyebrow: "Course outline & milestones",
  curriculumTitle: "Curriculum breakdown",
  curriculumDescription:
    "Explore what each unit covers. Pacing adjusts to your child's progress and school coursework.",
  mentorsEyebrow: "Instruction & guidance",
  mentorsTitle: "Course mentors",
  allTutorsLabel: "All tutors",
  sidebarEyebrow: "COURSE TUITION & DETAILS",
  sidebarTitle: "Course summary",
  priceLabel: "Course Price",
  priceNote: "Flexible per-session or monthly packages",
  durationLabel: "Duration",
  scheduleLabel: "Time & Schedule",
  scheduleNote: "Reschedule anytime with 24h notice",
  formatLabel: "Format",
  formatNote: "Live interactive online classroom",
  guarantees: [
    "100% Tutor Match Guarantee",
    "School homework & quiz aligned",
  ],
  relatedEyebrow: "Other pathways",
  relatedTitle: "Related programs",
  viewDirectoryLabel: "View directory",
} as const;
