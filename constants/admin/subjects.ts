import React from "react";
import {
  BookOpen,
  Calculator,
  FlaskConical,
  Code2,
  Target,
  GraduationCap,
  Award,
} from "lucide-react";

export interface SubjectFormState {
  name: string;
  code: string;
  category: string;
  description: string;
  icon: string;
  color: string;
  gradeLevel: string;
  programIds: string[];
  status: "active" | "archived";
}

export const SUBJECT_ICON_MAP: Record<string, React.ElementType> = {
  Calculator,
  FlaskConical,
  BookOpen,
  Code2,
  Target,
  GraduationCap,
  Award,
  Sparkles: Award,
};

export const SUBJECT_CATEGORY_FILTER_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "STEM", label: "STEM" },
  { value: "Humanities", label: "Humanities" },
  { value: "Language", label: "Language & Literature" },
  { value: "Technology", label: "Technology & Computing" },
  { value: "College Prep", label: "College Prep & Testing" },
];

export const SUBJECT_CATEGORY_OPTIONS = [
  { value: "STEM", label: "STEM" },
  { value: "Humanities", label: "Humanities" },
  { value: "Language", label: "Language & Literature" },
  { value: "Technology", label: "Technology & Coding" },
  { value: "College Prep", label: "College Prep & Testing" },
  { value: "General", label: "General Education" },
];

export const SUBJECT_GRADE_LEVEL_OPTIONS = [
  { value: "Grades K-12", label: "Grades K-12" },
  { value: "Elementary (K-5)", label: "Elementary (K-5)" },
  { value: "Middle School (6-8)", label: "Middle School (6-8)" },
  { value: "High School (9-12)", label: "High School (9-12)" },
  { value: "College Pathway", label: "College Pathway" },
];

export const SUBJECT_ICON_OPTIONS = [
  { value: "Calculator", label: "Calculator (Math)" },
  { value: "FlaskConical", label: "Flask / Lab (Science)" },
  { value: "BookOpen", label: "Book (English / Reading)" },
  { value: "Code2", label: "Code (Technology)" },
  { value: "Target", label: "Target (Test Prep)" },
  { value: "GraduationCap", label: "Graduation Cap (College)" },
  { value: "Award", label: "Award (Enrichment)" },
];

export const SUBJECT_COLOR_PRESETS = [
  "#0A5C4C",
  "#0284C7",
  "#7C3AED",
  "#D97706",
  "#E11D48",
  "#059669",
];

export const SUBJECT_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "archived", label: "Archived" },
];

export const SUBJECT_STATUS_OPTIONS = [
  { value: "active", label: "Active (Visible on public site)" },
  { value: "archived", label: "Archived" },
] as const;

export const SUBJECTS_TABLE_HEADERS = [
  "Subject Discipline",
  "Code",
  "Category",
  "Connected Programs",
  "Status",
  "Actions",
] as const;

export const DEFAULT_SUBJECT_FORM: SubjectFormState = {
  name: "",
  code: "",
  category: "STEM",
  description: "",
  icon: "BookOpen",
  color: "#0A5C4C",
  gradeLevel: "Grades K-12",
  programIds: [],
  status: "active",
};

export const createDefaultSubjectForm = (): SubjectFormState => ({
  ...DEFAULT_SUBJECT_FORM,
  programIds: [],
});

export const SUBJECTS_PAGE_SIZE = 50;
