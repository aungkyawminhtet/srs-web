export interface HeroContent {
  badge: string;
  titleLine1: string;
  titleLine2: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
}

export interface HeroSlide {
  id: string;
  image: string;
  imageAlt: string;
}

export type HeroFeatureIconName = "User" | "Video" | "BarChart3";

export interface HeroFeatureItem {
  iconName: HeroFeatureIconName;
  title: string;
  subtitle: string;
}

export interface HomeFaqItem {
  q: string;
  a: string;
}

export type HowItWorksIconName = "MessageSquareText" | "Compass" | "Rocket";

export interface HomeHowItWorksStep {
  number: string;
  iconName: HowItWorksIconName;
  title: string;
  description: string;
}

export type ValuePillarIconName = "Smile" | "Target" | "TrendingUp";

export interface HomeValuePillar {
  iconName: ValuePillarIconName;
  title: string;
  description: string;
  iconBg: string;
}

export const HERO_CONTENT: HeroContent = {
  badge: "1:1 & Small-Group Tutoring / Grades 1–12",
  titleLine1: "A little guidance.",
  titleLine2: "A brighter future.",
  description:
    'From that first "I get it!" to lifelong milestones. Technoverse Myanmar matches your learner with certified mentors who adapt to their pace, style, and curriculum.',
  primaryCta: { label: "Find your matched tutor", href: "/tutors" },
  secondaryCta: { label: "Explore programs", href: "/programs" },
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "tutor-matching",
    image: "/images/tutoring-session.jpg",
    imageAlt: "Mentor guiding student at a sunlit wooden desk",
  },
  {
    id: "coding-robotics",
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1600&auto=format&fit=crop",
    imageAlt: "Students collaborating on coding projects with laptops",
  },
  {
    id: "progress-certificates",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1600&auto=format&fit=crop",
    imageAlt: "Students learning together and tracking academic milestones",
  },
];

export const HERO_FEATURE_ITEMS: HeroFeatureItem[] = [
  {
    iconName: "User",
    title: "Personalized tutor matching",
    subtitle: "A mentor who fits your learner",
  },
  {
    iconName: "Video",
    title: "1:1 live interactive sessions",
    subtitle: "Ask questions, get help in real time",
  },
  {
    iconName: "BarChart3",
    title: "Structured progress tracking",
    subtitle: "See what's improving and what's next",
  },
];

export const HOME_PROGRAMS_SECTION = {
  eyebrow: "Plans & Grade Coverage",
  title: "Meet their needs. Feed their curiosity.",
  description:
    "From foundational math and reading to advanced exam preparation, tailored to your learner's curriculum.",
  ctaLabel: "View all programs",
  ctaHref: "/programs",
  emptyState:
    "Programs published from the Admin Dashboard will appear here automatically.",
  formats: {
    oneToOne: {
      title: "One-to-one tutoring",
      description:
        "100% personalized attention with a dedicated mentor matched to your student's strengths, learning pace, and goals.",
      badge: "Dedicated 1:1 Pace",
      ctaLabel: "Find a 1:1 mentor",
      ctaHref: "/tutors",
    },
    smallGroup: {
      title: "Small-group learning",
      description:
        "Interactive live sessions with 3 to 5 peers — ideal for collaborative problem-solving, exam prep cohorts, and guided workshops.",
      badge: "3–5 Peer Cohorts",
      ctaLabel: "Explore cohorts",
      ctaHref: "/programs",
    },
  },
} as const;

export const HOME_TUTORS_SECTION = {
  eyebrow: "Vetted Academic Mentors",
  title: "Patient guides. Curious minds. Your team.",
  description:
    "Connect with certified instructors who match your student's learning style, goals, and language.",
  ctaLabel: "Browse all tutors",
  ctaHref: "/tutors",
  emptyState:
    "Tutor profiles added in the Admin Dashboard will appear here automatically.",
} as const;

export const HOME_FAQS: HomeFaqItem[] = [
  {
    q: "How do you match my child with a tutor?",
    a: "We match based on academic goals, learning pace, schedule availability, and curriculum needs so your learner gets a mentor who clicks from day one.",
  },
  {
    q: "What grades and subjects do you support?",
    a: "We support Grades 1 through 12 across Mathematics, Sciences, English & Writing, Computer Science, and standardized exam preparation.",
  },
  {
    q: "What does a student need for an online lesson?",
    a: "A laptop, desktop, or tablet with a microphone and stable internet connection. All assignments, schedules, and class links live right inside the student dashboard.",
  },
  {
    q: "Can we choose one-to-one or small-group classes?",
    a: "Yes — choose 1:1 personalized mentoring for focused progress, or join a 3–5 student cohort for collaborative learning.",
  },
  {
    q: "How do enrollment and tuition payments work?",
    a: "Browse any program, submit your enrollment with local or bank transfer slip (KBZPay, CB Pay, AYA Pay, Wave Pay, or Bank Transfer), and unlock instant access once verified.",
  },
];

export const HOME_FAQ_SECTION = {
  eyebrow: "Common Questions",
  title: "Let's make the first step easier.",
  description:
    "Everything you need to know about tutor matching, live lessons, and enrollment.",
  helpCard: {
    title: "Still have a question?",
    subtitle: "Connect directly with our academic team.",
    ctaLabel: "View contact details",
    ctaHref: "/activities#contact",
  },
} as const;

export const HOME_HOW_IT_WORKS_SECTION = {
  eyebrow: "3 Simple Steps",
  titleLine1: "From “where do we begin?”",
  titlePrefix: "to",
  titleHighlight: "“we’ve got this.”",
  description:
    "Getting quality academic support shouldn’t be stressful. We make finding and working with an exceptional tutor seamless from day one.",
} as const;

export const HOME_HOW_IT_WORKS_STEPS: HomeHowItWorksStep[] = [
  {
    number: "01",
    iconName: "MessageSquareText",
    title: "Tell us about your child",
    description:
      "Share their grade level, subjects needing attention, personal interests, and schedule preferences. We take time to understand both the academic goals and the person behind them.",
  },
  {
    number: "02",
    iconName: "Compass",
    title: "Build a plan together",
    description:
      "We handpick the best tutor fit based on personality and teaching style. During your first session, we conduct a friendly diagnostic and map out a structured learning plan.",
  },
  {
    number: "03",
    iconName: "Rocket",
    title: "Learn, reflect, keep growing",
    description:
      "Consistent weekly 1:1 sessions keep momentum high. Parents receive detailed session notes after every lesson, while monthly reviews ensure goals remain on target.",
  },
];

export const HOME_VALUE_PILLARS: HomeValuePillar[] = [
  {
    iconName: "Smile",
    title: "Confidence comes first",
    description:
      "We build a supportive, encouraging environment where asking questions is celebrated and mistakes become natural stepping stones to mastery.",
    iconBg: "bg-emerald-50 text-emerald-700",
  },
  {
    iconName: "Target",
    title: "A plan, not a guess",
    description:
      "Comprehensive diagnostic assessment pinpoints exact learning gaps, enabling a personalized syllabus aligned with your school curriculum.",
    iconBg: "bg-blue-50 text-blue-700",
  },
  {
    iconName: "TrendingUp",
    title: "Progress you can follow",
    description:
      "Transparent session notes, homework tracking, and weekly progress reports sent directly to parents so you always know how your child is doing.",
    iconBg: "bg-purple-50 text-purple-700",
  },
];

export const HOME_FAMILY_PARTNERSHIP = {
  image: "/images/tutoring-session.jpg",
  imageAlt: "Mother and son learning together happily with tutor guidance",
  guaranteeTitle: "100% Satisfaction Guarantee",
  guaranteeSubtitle: "Love your tutor or your next match is free",
  badge: "For Families and Students",
  titleLine1: "A new school system.",
  titleHighlight: "A familiar helping hand.",
  description:
    "Navigating advanced placement courses, shifting state standards, and exam stress can feel overwhelming. We bridge the gap between school curriculum and home study, empowering your student with independent habits that last through college.",
  featurePills: [
    "Weekly parent email recap",
    "Flexible reschedule up to 24h",
    "Dedicated learning advisor",
  ],
  ctaLabel: "Talk with an education advisor",
  ctaHref: "/tutors",
} as const;

export const HOME_RESOURCES_SECTION = {
  eyebrow: "Family Resources",
  title: "Practical guides for the road ahead.",
  ctaLabel: "Explore all resources",
  ctaHref: "/resources",
  readCtaLabel: "Read guide",
} as const;

export const HOME_VIRTUAL_CLASSROOM = {
  windowTitle: "tutoreem live classroom • Algebra II",
  timerLabel: "00:42:18",
  whiteboardEyebrow: "Step-by-step resolution",
  whiteboardTitle: "Finding the Unknown",
  equationSteps: ["2x + 4 = 12", "2x = 8", "x = 4"],
  feedbackNote: "Great job! You subtracted 4 on both sides to isolate x.",
  syncStatus: "Grid 100% • Sync Active",
  tutorCam: {
    image:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=600&auto=format&fit=crop",
    alt: "Tutor explaining problem on webcam",
    label: "Lin Chen (Tutor)",
  },
  studentCam: {
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop",
    alt: "Student attending live lesson",
    label: "Emma (Student)",
  },
  badge: "The Virtual Classroom Experience",
  titleLine1: "A real connection.",
  titleHighlight: "An “aha!” in real time.",
  description:
    "More than a standard video call. Our proprietary interactive classroom makes complex concepts click through live digital whiteboards, simultaneous document editing, and immediate feedback.",
  features: [
    {
      lead: "Interactive whiteboard:",
      body: "Draw math equations, sketch biological diagrams, or annotate essays alongside your tutor.",
    },
    {
      lead: "Session recordings:",
      body: "Review explanations and step-by-step notes anytime before tests and finals.",
    },
    {
      lead: "Curated question banks:",
      body: "Real-time problem sets aligned to your school district’s specific textbooks.",
    },
  ],
} as const;

export const HOME_CTA_BANNER = {
  badge: "Ready to start?",
  title: "Let’s find your child’s way forward.",
  description:
    "Take our 2-minute diagnostic and speak with an academic advisor. Your first diagnostic session and tutor matching are 100% free.",
  ctaLabel: "Book a free consultation",
  ctaHref: "/tutors",
} as const;
