import { SITE_BRAND } from "./site";

export type ContactActionIconName = "Award" | "User" | "Globe2";

export interface ContactActionCardItem {
  iconName: ContactActionIconName;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  isAnchor?: boolean;
}

export interface ContactSelectOption {
  value: string;
  label: string;
}

export interface ContactFaqCategory {
  id: string;
  label: string;
}

export interface ContactFaqItem {
  category: string;
  q: string;
  a: string;
}

export const CONTACT_HERO = {
  eyebrow: "GOOD QUESTIONS WELCOME",
  title: "Let's make the next step easier.",
  description:
    "Choosing a program, navigating a new school system or finding your way around your account? Our family team is a helpful place to begin.",
} as const;

export const CONTACT_ACTION_CARDS: ContactActionCardItem[] = [
  {
    iconName: "Award",
    title: `New to ${SITE_BRAND.fullName}?`,
    description:
      "Start with a free conversation about your child's needs and learning style.",
    ctaLabel: "Book a consultation",
    href: "/consultation",
  },
  {
    iconName: "User",
    title: "Already learning with us?",
    description:
      "Use your parent account to review lessons, see notes, and contact your team.",
    ctaLabel: "Go to parent login",
    href: "/login",
  },
  {
    iconName: "Globe2",
    title: "Prefer another language?",
    description:
      "Request family support and advice in English, Burmese or Chinese.",
    ctaLabel: "Tell us your preference below",
    href: "#message-form",
    isAnchor: true,
  },
];

export const CONTACT_LISTENING_SECTION = {
  eyebrow: "WE'RE LISTENING",
  title: "Tell us what's on your mind.",
  description:
    "Share your questions and how you'd like us to respond. You do not need to know the right program or the right words yet.",
  disclaimer:
    "Please do not include passwords or sensitive student records in your message. For scheduled lesson prompts, use your parent account so your learning team has the right context.",
  formHeading: "Send a message",
  submitLabel: "Send message",
  submittingLabel: "Sending...",
  privacyText:
    "I have read the privacy policy and agree to be contacted regarding my message.",
  confirmationBadge: "Message sent • Confirmation",
  sendAnotherLabel: "Send another message",
} as const;

export const CONTACT_LISTENING_POINTS = [
  "Questions about programs and tutor matching",
  "Help understanding packages and schedules",
  "Account and learning-platform support",
] as const;

export const CONTACT_TOPIC_OPTIONS: ContactSelectOption[] = [
  { value: "Programs & matching", label: "Programs & matching" },
  { value: "Pricing & packages", label: "Pricing & packages" },
  { value: "Lesson scheduling", label: "Lesson scheduling" },
  { value: "Account & login support", label: "Account & login support" },
  {
    value: "Multilingual family request",
    label: "Multilingual family request",
  },
  { value: "Other inquiry", label: "Other inquiry" },
];

export const CONTACT_LANGUAGE_OPTIONS: ContactSelectOption[] = [
  { value: "Chinese", label: "Chinese (Mandarin)" },
  { value: "Burmese", label: "Burmese" },
  { value: "English", label: "English" },
];

export const CONTACT_FORM_DEFAULTS = {
  name: "Mei Chen",
  email: "mei.chen@example.com",
  topic: "Programs & matching",
  language: "Chinese",
  message:
    "I'm looking for Algebra I support for my child. Could you help us compare one-to-one lessons with a small group?",
  agree: true,
} as const;

export const CONTACT_FAQ_SECTION = {
  eyebrow: "A LITTLE CLARITY",
  title: "What would you like to know?",
  description:
    "Start with the essentials. If your question is personal to your family, send us a message above.",
} as const;

export const CONTACT_FAQ_CATEGORIES: ContactFaqCategory[] = [
  { id: "all", label: "Getting started" },
  { id: "lessons", label: "Lessons & learning" },
  { id: "packages", label: "Packages & scheduling" },
  { id: "account", label: "Account support" },
];

export const CONTACT_FAQS: ContactFaqItem[] = [
  {
    category: "all",
    q: "How do you match my child with a tutor?",
    a: "We start with a free consultation about your child's goals, current learning needs, schedule and preferred language. Then we recommend a tutor and a learning plan together.",
  },
  {
    category: "all",
    q: "What ages and subjects do you support?",
    a: "We support grades K through 12 across Math (elementary through AP calculus), English literacy & essay writing, Sciences (general science through AP biology & chemistry), Coding foundations, and SAT/ACT test preparation.",
  },
  {
    category: "lessons",
    q: "Can we choose one-to-one or small-group lessons?",
    a: "Yes! One-to-one is dedicated personal instruction tailored to your child's current school curriculum. Small groups (3–5 peers) are interactive, collaborative, and budget-friendly.",
  },
  {
    category: "lessons",
    q: "What does my child need for an online lesson?",
    a: "A computer or tablet with a webcam, microphone, stable internet connection, and notebook with pencils. All whiteboard tools and digital materials run directly in your web browser—no complicated software to install.",
  },
  {
    category: "packages",
    q: "How do monthly packages and parent updates work?",
    a: "Packages include 4 live 55-minute lessons each month. After each session, the tutor submits a brief lesson summary and practice recommendation visible in your parent dashboard.",
  },
  {
    category: "packages",
    q: "Can you support families in Burmese or Chinese?",
    a: "Yes! Many of our mentors and family coordinators are fully bilingual in English and Burmese or Mandarin Chinese, helping students and parents navigate American coursework with confidence.",
  },
  {
    category: "account",
    q: "What if I need to reschedule a lesson?",
    a: "You can reschedule or cancel a session directly from your parent account up to 24 hours in advance with zero penalty.",
  },
  {
    category: "account",
    q: "I can't sign in. What should I do?",
    a: "Visit our password recovery page to request a reset link sent to your registered email address, or contact our family team below for immediate verification assistance.",
  },
];

export const CONTACT_SIGNIN_HELP = {
  title: "Need help signing in?",
  description:
    'Use “Forgot password?” on the login page. We\'ll send a reset link if an account exists for your email address. Never share your password with anyone.',
  ctaLabel: "Recover your password",
  ctaHref: "/forgot-password",
} as const;
