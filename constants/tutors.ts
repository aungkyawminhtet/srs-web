export interface TutorLanguageOption {
  value: string;
  label: string;
}

export interface TutorExpectationCard {
  title: string;
  description: string;
}

export const TUTORS_HERO = {
  eyebrow: "Good learning starts with good people",
  title: "Patient guides. Curious minds. Your team.",
  description:
    "Find a tutor who makes room for questions, understands your child's goals and helps the next step feel possible.",
  searchPlaceholder:
    "Search by name, subject, specialization or skill...",
  subjectAllLabel: "Subject: All",
  loadingText: "Loading verified tutors from database...",
  customMatchLabel: "Request a custom tutor match",
  customMatchHref: "/consultation",
} as const;

export const TUTOR_LANGUAGE_OPTIONS: TutorLanguageOption[] = [
  { value: "all", label: "Language: Any" },
  { value: "English", label: "English" },
  { value: "Chinese", label: "Chinese" },
  { value: "Burmese", label: "Burmese" },
];

export const TUTORS_EMPTY_STATES = {
  noPublishedTitle: "No Tutors Published Yet",
  noPublishedDescription:
    "New tutors created in the Admin Dashboard will appear here automatically.",
  noMatchTitle: "No Tutors Match Your Search",
  noMatchDescription:
    "Try adjusting your search criteria or clear the filters.",
  resetButtonLabel: "Reset Filters",
} as const;

export const TUTORS_EXPECTATIONS_SECTION = {
  eyebrow: "What to expect",
  title: "A real person, right there with them.",
  cards: [
    {
      title: "Room to ask",
      description:
        "Questions are where learning begins. We slow down, revisit basics and make sure understanding sticks before moving forward.",
    },
    {
      title: "Clear, regular updates",
      description:
        "Short, useful session notes after each meeting so parents stay informed without having to sit through every lesson.",
    },
    {
      title: "Consistent support",
      description:
        "The same tutor, week after week. Building rapport makes it easier to work through tough topics and celebrate real progress.",
    },
  ] satisfies TutorExpectationCard[],
} as const;

export const TUTOR_DETAIL_LABELS = {
  backToTutors: "Our tutors",
  notFoundTitle: "Tutor Not Found",
  notFoundDescription:
    "This tutor profile does not exist or has been removed.",
  backButtonLabel: "Back to all tutors",
  verifiedEyebrow: "Verified Academic Mentor",
  onlineMentoringBadge: "1:1 Online Mentoring",
  consultationHref: "/consultation",
  tutorsHref: "/tutors",
  programsFallbackHref: "/programs",
  expertiseEyebrow: "Subject Expertise",
  exploreProgramsLabel: "Explore programs",
  availabilityEyebrow: "Weekly Schedule",
  availabilityTitle: "Typical availability",
  slotFormatBadge: "1:1 Online",
} as const;

export const buildTutorSubjectDescription = (subject: string): string =>
  `Personalized 1:1 concept mastery, coursework support, and exam readiness in ${subject}.`;
