/**
 * Owner & Organization Site-Wide Default Constants
 *
 * Update these values when real owner data (brand, contact info, social links,
 * and payment receiving accounts) changes. All pages and shared layout components
 * fall back to these constants when API data is not yet configured.
 */

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface BankingAccountOption {
  id: string;
  name: string;
  accountNumber: string;
  accountName: string;
}

export const SITE_BRAND = {
  name: "Technoverse",
  fullName: "Technoverse Myanmar",
  tagline:
    "Technoverse Myanmar — Online Coding, 3D Modeling, AI Exploration, Arduino & IoT Robotics programs for kids and young learners.",
  localesLabel: "English • Myanmar",
} as const;

export const DEFAULT_SITE_CONTACT = {
  email: "support@technoversemyanmar.com",
  phone: "09953324555",
  formattedPhone: "+95 9 953 324 555",
  address: "Yangon, Myanmar",
  officeHours: "Mon – Sun · 9:00 AM – 8:00 PM (MMT)",
  note: "Our academic coordinators are happy to guide you through curriculum options, schedules, and enrollment.",
  facebookUrl:
    "https://www.facebook.com/Technoverse.myanmar?mibextid=ZbWKwL",
  telegramUrl: "https://t.me/+hwJ3Vwwk9mJhYjhl",
  youtubeUrl: "https://www.youtube.com/@technoversemyanmar7623",
  tiktokUrl:
    "https://www.tiktok.com/@technoverse.myanm?_t=ZS-8y4QhpJtnIG&_r=1",
} as const;

export const PUBLIC_NAV_ITEMS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Programs", href: "/programs" },
  { label: "Subjects", href: "/subjects" },
  { label: "Our tutors", href: "/tutors" },
  { label: "Activities", href: "/activities" },
  { label: "About us", href: "/about" },
];

export const PUBLIC_NAV_ACTIONS = {
  login: { label: "Log in", href: "/login" },
  consultation: { label: "Free consultation", href: "/consultation" },
} as const;

export const FOOTER_LINK_GROUPS: {
  title: string;
  colSpanClass: string;
  links: NavLinkItem[];
}[] = [
  {
    title: "Explore",
    colSpanClass: "lg:col-span-3",
    links: [
      { label: "Programs", href: "/programs" },
      { label: "Subjects", href: "/subjects" },
      { label: "Our Tutors", href: "/tutors" },
    ],
  },
  {
    title: "Platform",
    colSpanClass: "lg:col-span-2",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Activities", href: "/activities" },
      { label: "Contact", href: "/activities#contact" },
    ],
  },
  {
    title: "Account",
    colSpanClass: "lg:col-span-2",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create Account", href: "/register" },
      { label: "Free Consultation", href: "/consultation" },
    ],
  },
];

export const DEFAULT_BANKING_OPTIONS: BankingAccountOption[] = [
  {
    id: "KBZ Pay",
    name: "KBZ Pay",
    accountNumber: "09953324555",
    accountName: "Kyaw Soe Lwin",
  },
  {
    id: "KBZ Mobile Banking",
    name: "KBZ Mobile Banking",
    accountNumber: "99930799912632801",
    accountName: "U Kyaw Soe Lwin",
  },
  {
    id: "AYA Pay",
    name: "AYA Pay",
    accountNumber: "09953324555",
    accountName: "Kyaw Soe Lwin",
  },
  {
    id: "AYA Mobile Banking",
    name: "AYA Mobile Banking",
    accountNumber: "40027916021",
    accountName: "Kyaw Soe Lwin",
  },
];
