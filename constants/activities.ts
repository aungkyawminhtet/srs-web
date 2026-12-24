import { DEFAULT_SITE_CONTACT, SITE_BRAND } from "./site";

export interface ActivityNavPill {
  label: string;
  href: string;
}

export const ACTIVITIES_HERO = {
  badge: "Community & Milestones",
  titlePrefix: "Activities, Achievements &",
  titleHighlight: "Contact",
  description: `Explore our latest workshops, student milestones, and ways to connect with the ${SITE_BRAND.fullName} team.`,
} as const;

export const ACTIVITIES_NAV_PILLS: ActivityNavPill[] = [
  { label: "Activities", href: "#activities" },
  { label: "Achievements", href: "#achievements" },
  { label: "Contact", href: "#contact" },
];

export const ACTIVITIES_SECTION_LABELS = {
  activities: {
    title: "Platform Activities",
    cardCta: "Read more",
  },
  achievements: {
    title: "Achievements",
    cardCta: "View highlight",
  },
  contact: {
    eyebrow: "Get in Touch",
    title: "Contact our team",
    defaultNote:
      "Reach out to our academic team for program guidance, enrollment support, or partnership inquiries.",
    consultationCta: {
      label: "Book Consultation",
      href: "/consultation",
    },
    socialDefaults: {
      facebookUrl: DEFAULT_SITE_CONTACT.facebookUrl,
      telegramUrl: DEFAULT_SITE_CONTACT.telegramUrl,
      youtubeUrl: DEFAULT_SITE_CONTACT.youtubeUrl,
      tiktokUrl: DEFAULT_SITE_CONTACT.tiktokUrl,
    },
    infoDefaults: {
      email: DEFAULT_SITE_CONTACT.email,
      phone: DEFAULT_SITE_CONTACT.phone,
      address: DEFAULT_SITE_CONTACT.address,
      officeHours: "Mon – Sat · 9:00 AM – 6:00 PM",
    },
    fieldLabels: {
      email: "Email",
      phone: "Phone",
      location: "Location",
      officeHours: "Office Hours",
    },
  },
  detail: {
    backLabel: "Back to Activities & Achievements",
    backHref: "/activities",
    notFoundTitle: "Activity or Highlight Not Found",
    notFoundDescription:
      "This post may have been unpublished or moved. Browse our latest community activities and student milestones below.",
    typeLabels: {
      activity: "Platform Activity",
      achievement: "Student Achievement",
      resource: "Community Resource",
    },
    overviewHeading: "Overview",
    detailsHeading: "Full Story & Highlights",
    relatedEyebrow: "More From Our Community",
    relatedTitle: "Related activities & achievements",
    relatedCtaLabel: "View all activities",
    consultationCallout: {
      eyebrow: "Join Our Next Cohort",
      title: "Want your child to join upcoming workshops & showcases?",
      description:
        "Speak with an academic advisor to match your learner with the right live program and community events.",
      ctaLabel: "Book a free consultation",
      ctaHref: "/consultation",
    },
  },
} as const;

export const ACTIVITIES_EMPTY_STATES = {
  activities:
    "No activities published yet. Check back soon for upcoming workshops and events.",
  achievements:
    "Student and platform achievements will appear here once published.",
} as const;
