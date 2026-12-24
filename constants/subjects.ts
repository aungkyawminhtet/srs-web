export interface SubjectCategoryFilter {
  id: string;
  label: string;
}

export const SUBJECTS_HERO = {
  eyebrow: "Strong foundations. Bigger possibilities.",
  title: "Every subject. A new way in.",
  description:
    "Sometimes a different explanation makes all the difference. Find live support that connects with how your child thinks, learns and grows.",
  loadingText: "Loading academic subjects...",
  countSuffix: "1:1 online tutoring",
} as const;

export const SUBJECT_CATEGORIES: SubjectCategoryFilter[] = [
  { id: "all", label: "All subjects" },
  { id: "stem", label: "STEM & Science" },
  { id: "humanities", label: "Humanities & Writing" },
  { id: "technology", label: "Technology & Coding" },
  { id: "college prep", label: "College Prep & Testing" },
];

export const SUBJECTS_EMPTY_STATES = {
  noPublishedTitle: "No Subjects Published Yet",
  noPublishedDescription:
    "New subjects created in the Admin Dashboard will appear here automatically.",
  noMatchTitle: "No Subjects in this Category",
  noMatchDescription:
    'Select "All subjects" above to view available academic disciplines.',
  viewAllLabel: "View All Subjects",
} as const;

export const SUBJECTS_STARTING_POINT_BANNER = {
  image: "/images/tutoring-session.jpg",
  imageAlt: "Student with laptop smiling during live tutoring lesson",
  eyebrow: "A plan, not a guess",
  titleLine1: "Start with what they know.",
  titleLine2: "Build from there.",
  description:
    "Bring a school assignment, a recent challenge or simply a question. We'll help identify a useful starting point and connect the right skills across subjects.",
  bullets: [
    "School-aligned support and enrichment",
    "Shared materials and parent progress updates",
  ],
  footerNote:
    "Need support in more than one subject? Talk to us about a coordinated plan.",
} as const;

export const SUBJECT_DETAIL_LABELS = {
  backToSubjects: "All subjects",
  notFoundTitle: "Subject Not Found",
  notFoundDescription:
    "This subject does not exist or has been removed from the catalog.",
  backButtonLabel: "Back to all subjects",
  defaultSubjectTitle: "Academic Subject",
  defaultCategory: "ACADEMIC SUBJECT",
  defaultGradeLevel: "Grades K–12",
  formatSuffix: "1:1 and small group options",
  consultationCtaLabel: "Book a free consultation",
  consultationHref: "/consultation",
  atAGlanceEyebrow: "AT A GLANCE",
  pathwaySuffix: "Pathway",
  atAGlanceBullets: [
    "School-aligned conceptual foundations",
    "Personalized 1:1 pacing & homework review",
    "Structured exam and coursework preparation",
  ],
  programsEyebrow: "Course offerings",
  tutorsEyebrow: "Expert instructors",
  browseAllTutorsLabel: "Browse all tutors",
  tutorsHref: "/tutors",
  subjectsHref: "/subjects",
} as const;

export const buildEmptySubjectProgramsCopy = (subjectTitle: string) => ({
  title: `No programs published for ${subjectTitle} yet`,
  description: `Programs assigned to ${subjectTitle} in the Admin Dashboard will appear here automatically.`,
});
