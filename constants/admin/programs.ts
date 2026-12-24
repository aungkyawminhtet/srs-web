import { BookOpen, GraduationCap, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface SyllabusModuleFormItem {
  title: string;
  description: string;
  hours?: number;
  topicsText: string;
  status?: "pending" | "in_progress" | "completed";
}

export interface AdminProgramFormState {
  id?: string;
  slug?: string;
  name: string;
  headline: string;
  subject: string;
  subjectId: string;
  grades: string;
  format: string;
  price: string;
  duration: string;
  lessonsCount: number | "";
  scheduleOptions: string;
  iconName: string;
  promise: string;
  overview: string;
  features: string[];
  syllabus: SyllabusModuleFormItem[];
  instructorIds: string[];
  state: "Published" | "Draft" | "Archived";
  thumbnail: string;
}

export interface AdminProgramRow extends AdminProgramFormState {
  id: string;
  delivery: string;
  mentorsCount: number;
  studentsCount: number;
  progress: number;
  completedModules: number;
  totalModules: number;
}

export type ProgramDetailTabId = "overview" | "students" | "mentors";

export interface ProgramDetailTabConfig {
  id: ProgramDetailTabId;
  baseLabel: string;
  icon: LucideIcon;
}

export const BASE_SUBJECT_OPTIONS = [
  "Basic Coding",
  "Scratch Coding",
  "3D Modeling",
  "ICT & Digital Literacy",
  "Mobile App Development",
  "Python",
  "Web Design & Development",
  "AI Exploration",
  "Arduino",
  "IoT & Robotics",
];

export const GRADE_OPTIONS = [
  "Age 5-7",
  "Age 7-9",
  "Age 8-10",
  "Age 8+",
  "Age 10-16",
  "Age 10-17",
  "Age 11-17",
  "Age 11-18",
  "Age 12-18",
  "Level 1",
  "Level 2",
  "Level 3",
  "Level 1+2",
  "All Levels",
];

export const FORMAT_OPTIONS = ["Section 1", "Section 2", "Section 3", "One-on-One"];

export const ICON_OPTIONS = [
  { value: "BookOpen", label: "Book (General / Reading)" },
  { value: "Code2", label: "Code (CS / Database / Tech)" },
  { value: "Calculator", label: "Calculator (Mathematics)" },
  { value: "FlaskConical", label: "Lab Flask (Sciences)" },
  { value: "TrendingUp", label: "Trending Up (Economics / Data)" },
  { value: "PenTool", label: "Pen (Writing / Design)" },
  { value: "Shapes", label: "Shapes (Foundations)" },
  { value: "Target", label: "Target (Exam Prep)" },
  { value: "GraduationCap", label: "Graduation Cap (College)" },
];

export const STATE_OPTIONS = [
  { value: "Published", label: "Published (Live on Website)" },
  { value: "Draft", label: "Draft (Hidden)" },
  { value: "Archived", label: "Archived" },
];

export const PROGRAM_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "drafts", label: "Draft" },
];

export const PROGRAMS_TABLE_HEADERS = [
  "Program & Outline",
  "Connected Subject",
  "Mentors",
  "Students",
  "Grades",
  "Pricing",
  "Progress",
  "Status",
  "Actions",
] as const;

export const PROGRAM_ENROLLED_STUDENTS_HEADERS = [
  "Student",
  "Level & Section",
  "Payment",
  "Status",
  "Certificate",
  "Action",
] as const;

export const PROGRAM_DETAIL_TABS: ProgramDetailTabConfig[] = [
  { id: "overview", baseLabel: "Overview & Syllabus", icon: BookOpen },
  { id: "students", baseLabel: "Enrolled Students", icon: Users },
  { id: "mentors", baseLabel: "Connected Mentors", icon: GraduationCap },
];

export const PROGRAM_DEFAULTS = {
  subject: "General",
  grades: "All Levels",
  format: "One-to-one",
  duration: "60 min",
  lessonsCount: 8,
  fallbackPriceNumber: 240,
  fallbackPriceText: "$240/month",
  scheduleOptions: "Flexible weekday & weekend slots",
  iconName: "BookOpen",
  pageSize: 50,
} as const;

export const EMPTY_PROGRAM_FORM: AdminProgramFormState = {
  name: "",
  headline: "",
  subject: "General",
  subjectId: "",
  grades: "",
  format: "",
  price: "",
  duration: "",
  lessonsCount: "",
  scheduleOptions: "",
  iconName: "BookOpen",
  promise: "",
  overview: "",
  features: [],
  syllabus: [],
  instructorIds: [],
  state: "Published",
  thumbnail: "",
};

export const createEmptyProgramForm = (): AdminProgramFormState => ({
  ...EMPTY_PROGRAM_FORM,
  features: [],
  syllabus: [],
  instructorIds: [],
});

export const buildDefaultOutcomes = (subjectLabel: string): string[] => [
  `Build strong conceptual mastery in ${subjectLabel}`,
  "Personalized pacing aligned to current schoolwork",
  "Interactive problem-solving with live mentor feedback",
  "Regular progress checkpoints shared with families",
];

export const buildDefaultSyllabus = (
  subjectLabel: string,
): SyllabusModuleFormItem[] => [
  {
    title: "Diagnostic & Core Foundations",
    description: `Assess current strengths in ${subjectLabel} and establish clear learning milestones.`,
    hours: 4,
    topicsText:
      "Baseline skill check & goal setting\nCore concept review & confidence building",
  },
  {
    title: "Guided Practice & Application",
    description:
      "Work through progressively challenging problems with real-time mentor feedback.",
    hours: 6,
    topicsText:
      "Step-by-step problem solving strategies\nSchool coursework & assignment alignment",
  },
  {
    title: "Mastery & Independent Fluency",
    description:
      "Synthesize concepts and prepare confidently for quizzes, projects, and exams.",
    hours: 6,
    topicsText:
      "Independent application & review\nMilestone assessment & next-step roadmap",
  },
];
