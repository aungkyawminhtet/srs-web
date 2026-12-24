export interface InstructorFormState {
  id?: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  title: string;
  customSubjectText: string;
  subjectIds: string[];
  programIds: string[];
  education: string;
  experienceYears: number | "";
  rating: number;
  bio: string;
  availability: string[];
  sessionIncludes: string[];
  avatar: string;
  status: "active" | "inactive";
}

export const TUTOR_BASE_SUBJECT_SUGGESTIONS = [
  "Mathematics",
  "Science",
  "English",
  "Computer Science",
  "Test Preparation",
];

export const TUTOR_LANGUAGE_OPTIONS = [
  "English",
  "Myanmar",
  "English & Myanmar",
];

export const TUTOR_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const TUTOR_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const TUTORS_TABLE_HEADERS = [
  "Instructor Account",
  "Connected Subjects",
  "Connected Programs",
  "Experience",
  "Status",
  "Actions",
] as const;

export const TUTOR_DEFAULTS = {
  fallbackRole: "Academic Instructor & Mentor",
  fallbackMentorLabel: "Academic Mentor",
  fallbackEducation: "Certified Academic Instructor",
  fallbackSpecialization: "Academic Mentoring",
  fallbackExperienceYears: 5,
  fallbackRating: 4.9,
  fallbackTempPassword: "instructor123",
  pageSize: 50,
} as const;

export const DEFAULT_TUTOR_FORM: InstructorFormState = {
  name: "",
  email: "",
  password: "",
  phone: "",
  title: "",
  customSubjectText: "",
  subjectIds: [],
  programIds: [],
  education: "",
  experienceYears: "",
  rating: 4.9,
  bio: "",
  availability: [],
  sessionIncludes: [],
  avatar: "",
  status: "active",
};

export const createDefaultTutorForm = (): InstructorFormState => ({
  ...DEFAULT_TUTOR_FORM,
  subjectIds: [],
  programIds: [],
  availability: [],
  sessionIncludes: [],
});
