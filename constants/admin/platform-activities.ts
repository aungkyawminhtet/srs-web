import { DEFAULT_SITE_CONTACT } from "@/constants/site";
import type { SiteContactInfo } from "@/lib/api/types";

export type PlatformActivityTab = "activity" | "achievement" | "contact";

export interface PlatformPostFormState {
  title: string;
  category: string;
  eventDate: string;
  metricBadge: string;
  summary: string;
  content: string;
  imageUrl: string;
  isPublished: boolean;
}

export const PLATFORM_POST_TABS: Array<{
  id: PlatformActivityTab;
  label: string;
}> = [
  { id: "activity", label: "Activities" },
  { id: "achievement", label: "Achievements" },
  { id: "contact", label: "Contact Info" },
];

export const ACTIVITY_CATEGORIES = [
  "Workshop",
  "Event",
  "Competition",
  "Community",
  "Announcement",
];

export const ACHIEVEMENT_CATEGORIES = [
  "Student Award",
  "Exam Milestone",
  "Platform Milestone",
  "Scholarship",
];

export const PLATFORM_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
];

export const DEFAULT_PLATFORM_SITE_CONTACT: SiteContactInfo = {
  email: DEFAULT_SITE_CONTACT.email,
  phone: DEFAULT_SITE_CONTACT.phone,
  address: DEFAULT_SITE_CONTACT.address,
  officeHours: DEFAULT_SITE_CONTACT.officeHours,
  facebookUrl: DEFAULT_SITE_CONTACT.facebookUrl,
  telegramUrl: DEFAULT_SITE_CONTACT.telegramUrl,
  youtubeUrl: DEFAULT_SITE_CONTACT.youtubeUrl,
  tiktokUrl: DEFAULT_SITE_CONTACT.tiktokUrl,
  note: DEFAULT_SITE_CONTACT.note,
};

export function createDefaultPlatformPostForm(
  tab: PlatformActivityTab = "activity"
): PlatformPostFormState {
  return {
    title: "",
    category:
      tab === "achievement" ? ACHIEVEMENT_CATEGORIES[0] : ACTIVITY_CATEGORIES[0],
    eventDate: "",
    metricBadge: "",
    summary: "",
    content: "",
    imageUrl: "",
    isPublished: true,
  };
}
