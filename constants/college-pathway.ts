export interface CollegeRoadmapMilestone {
  grade: string;
  title: string;
  description: string;
  tag: string;
  deliverables?: string[];
}

export type CollegePillarIconName = "BookOpen" | "Target" | "Award";

export interface CollegeAdvisoryFeature {
  iconName: CollegePillarIconName;
  title: string;
  description: string;
}

export const COLLEGE_PATHWAY_METADATA = {
  title: "College Pathway Program | Fun and Learn",
  description:
    "A calm, year-by-year college preparation roadmap for grades 8–12. Academic advising, course selection, and personalized mentoring.",
} as const;

export const COLLEGE_PATHWAY_HERO = {
  badge: "College-Ready Futures · Grades 8–12",
  title: "A calm, step-by-step roadmap to college.",
  description:
    "College planning can feel like a high-pressure puzzle. We break it down into a clear, year-by-year framework so your student builds confidence, discovers genuine passions, and presents their best authentic self without burnout.",
  primaryCta: {
    label: "Schedule Free College Advising Call",
    href: "/consultation",
  },
  secondaryCta: {
    label: "How Mentorship Works",
    href: "/how-it-works",
  },
  benefits: [
    {
      title: "1-on-1 Guidance",
      subtitle: "Dedicated former admissions advisor",
    },
    {
      title: "Zero Stress Timelines",
      subtitle: "Paced milestones from grade 8 to 12",
    },
    {
      title: "Balanced College Lists",
      subtitle: "Academic, financial & social fit",
    },
  ],
  heroImage: {
    src: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1000&auto=format&fit=crop",
    alt: "High school students collaborating on college applications and academic roadmaps",
    overlayEyebrow: "Personalized Pathways",
    overlayTitle: "Empowering students to stand out authentically",
  },
} as const;

export const COLLEGE_PATHWAY_ROADMAP_SECTION = {
  eyebrow: "Year-By-Year Progression",
  title: "The 4-Year College Milestone Framework",
  description:
    "Each stage focuses on meaningful growth instead of frantic last-minute cramming.",
  deliverablesLabel: "Core Deliverables",
} as const;

export const COLLEGE_PATHWAY_ROADMAP_FALLBACK: CollegeRoadmapMilestone[] = [
  {
    grade: "08–09",
    title: "Discover possibilities",
    description:
      "Explore academic interests, build effective study habits, and understand how high-school choices connect to future options.",
    tag: "CORE MILESTONE",
    deliverables: [
      "Interest reflection",
      "High school course conversations",
      "Independent study routines",
    ],
  },
  {
    grade: "10",
    title: "Build a foundation",
    description:
      "Review rigorous coursework, activities, and leadership opportunities. Get familiar with global university pathways.",
    tag: "CORE MILESTONE",
    deliverables: [
      "Course planning & AP selection",
      "Extracurriculars portfolio",
      "Early college list exploration",
    ],
  },
  {
    grade: "11",
    title: "Research with purpose",
    description:
      "Build a balanced college list, explore standardized testing strategies, and clarify questions around costs, fit, and majors.",
    tag: "CORE MILESTONE",
    deliverables: [
      "Curated college list",
      "Testing timeline (SAT/ACT)",
      "Summer enrichment roadmap",
    ],
  },
  {
    grade: "12",
    title: "Take the next step",
    description:
      "Create an organized application calendar, craft personal essays in the student's authentic voice, and evaluate admission offers.",
    tag: "CORE MILESTONE",
    deliverables: [
      "Application essay coaching",
      "Financial aid & scholarship review",
      "Final enrollment decision support",
    ],
  },
];

export const COLLEGE_PATHWAY_PILLARS_SECTION = {
  eyebrow: "Holistic Advising",
  title: "Three Pillars of Student Success",
  description:
    "A complete advisory ecosystem covering academics, activities, and storytelling.",
} as const;

export const COLLEGE_PATHWAY_ADVISORY_FEATURES: CollegeAdvisoryFeature[] = [
  {
    iconName: "BookOpen",
    title: "1. Academic Strategy & Rigor",
    description:
      "Selecting the right balance of honors, AP, and IB courses to show academic ambition without sacrificing well-being or GPA stability.",
  },
  {
    iconName: "Target",
    title: "2. Extracurricular Depth",
    description:
      "Moving past resume-padding checklists toward meaningful capstone projects, community impact, and genuine creative expression.",
  },
  {
    iconName: "Award",
    title: "3. Authentic Voice in Essays",
    description:
      "Translating personal challenges, values, and triumphs into memorable, reflective admissions essays that resonate with committees.",
  },
];
