import type { AppLocale, AppTheme } from "@/components/shared/HeaderPreferencesAndProfile";

export interface NotificationPreferenceMeta {
  key: "reminders" | "messages" | "weeklyProgress";
  title: string;
  description: string;
}

export const DEFAULT_STUDENT_SETTINGS: {
  locale: AppLocale;
  theme: AppTheme;
  reminders: boolean;
  messages: boolean;
  weeklyProgress: boolean;
} = {
  locale: "en",
  theme: "light",
  reminders: true,
  messages: true,
  weeklyProgress: true,
};

export const SETTINGS_LOCALE_OPTIONS: Array<{ value: AppLocale; label: string }> = [
  { value: "en", label: "English (EN)" },
  { value: "mm", label: "Myanmar (MM)" },
];

export const NOTIFICATION_PREFERENCE_ITEMS: NotificationPreferenceMeta[] = [
  {
    key: "reminders",
    title: "Lesson reminders",
    description: "24h & 10m before class",
  },
  {
    key: "messages",
    title: "Tutor messages",
    description: "Direct chat alerts",
  },
  {
    key: "weeklyProgress",
    title: "Weekly progress",
    description: "Summary every Sunday",
  },
];

export const STUDENT_SETTINGS_COPY = {
  title: "Settings",
  saveButtonLabel: "Save Preferences",
  savedMessage: "Preferences saved.",
  accountSectionTitle: "Account & Profile",
  editProfileLabel: "Edit Profile",
  editProfileHref: "/dashboard/profile",
  appearanceSectionTitle: "Language & Appearance",
  languageLabel: "Language",
  languageHint: "Default English (EN) · Myanmar (MM)",
  nightModeLabel: "Night Mode",
  nightModeHint: "Toggle between light and dark workspace theme",
  notificationsSectionTitle: "Notifications",
} as const;
export const DEFAULT_STUDENT_NAME = "Student";
