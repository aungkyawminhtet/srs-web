import { DEFAULT_SITE_CONTACT, SITE_BRAND } from "./site";

export type AboutPillarIconName = "Target" | "Users" | "ShieldCheck";

export interface AboutPillarItem {
  iconName: AboutPillarIconName;
  title: string;
  description: string;
}

export interface AboutJourneyStep {
  step: string;
  title: string;
  text: string;
}

export const ABOUT_HERO = {
  badge: `About ${SITE_BRAND.fullName}`,
  titlePrefix: "Empowering curious minds through",
  titleHighlight: "human mentorship.",
  description: `${SITE_BRAND.fullName} is a modern online coding, AI, and robotics education platform connecting students with caring, subject-expert mentors. We combine live instruction, structured curriculum, and clear student dashboards so every learner can thrive at their own pace.`,
  primaryCta: { label: "Explore Programs", href: "/programs" },
  secondaryCta: { label: "Meet Our Tutors", href: "/tutors" },
} as const;

export const ABOUT_BENTO_CARDS = {
  featured: {
    title: "Grades 1 – 12 & Exam Prep",
    description:
      "Structured 1:1 and small-group classes across STEM, languages, humanities, and university readiness.",
  },
  programs: {
    fallbackStat: "Live",
    label: "Active Programs",
  },
  mentors: {
    fallbackStat: "1:1",
    label: "Certified Mentors",
  },
} as const;

export const ABOUT_PILLARS_SECTION = {
  eyebrow: "Our Values",
  title: "Designed around how students actually learn.",
} as const;

export const ABOUT_PILLARS: AboutPillarItem[] = [
  {
    iconName: "Target",
    title: "Personalized Learning Paths",
    description:
      "Every learner starts with a tailored academic plan aligned to their current grade, school syllabus, and confidence level.",
  },
  {
    iconName: "Users",
    title: "Dedicated Mentorship",
    description:
      "Vetted instructors teach live in interactive 1:1 and small-cohort sessions, giving students consistent weekly guidance.",
  },
  {
    iconName: "ShieldCheck",
    title: "Transparent Progress",
    description:
      "Clear schedules, structured assignments, and verified progress tracking keep students and families informed at every step.",
  },
];

export const ABOUT_JOURNEY_SECTION = {
  eyebrow: "How Learning Works",
  title: "Three simple steps from first chat to real progress.",
} as const;

export const ABOUT_JOURNEY_STEPS: AboutJourneyStep[] = [
  {
    step: "01",
    title: "Free Academic Consultation",
    text: "Share your learner's grade, goals, and preferred schedule so our team can recommend the right track.",
  },
  {
    step: "02",
    title: "Matched Mentor & Program",
    text: "Get paired with a specialist tutor and enroll seamlessly into a structured subject or exam prep program.",
  },
  {
    step: "03",
    title: "Live Sessions & Growth",
    text: "Attend interactive classes, submit assignments through the student portal, and build lasting academic confidence.",
  },
];

export const ABOUT_CONTACT_CARD = {
  eyebrow: "Connect With Us",
  title: "Have questions about our programs or mentors?",
  defaultNote: DEFAULT_SITE_CONTACT.note,
  defaultEmail: DEFAULT_SITE_CONTACT.email,
  defaultPhone: DEFAULT_SITE_CONTACT.formattedPhone,
  defaultAddress: DEFAULT_SITE_CONTACT.address,
} as const;
