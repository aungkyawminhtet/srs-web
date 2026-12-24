import { SITE_BRAND } from "@/constants/site";

export const SETTINGS_STORAGE_KEY = "srs_admin_settings_v1";

export type AdminPaymentMethodKey =
  | "KBZPay"
  | "CB Pay"
  | "AYA Pay"
  | "Wave Pay"
  | "Bank Transfer";

export interface AdminSettingsState {
  displayName: string;
  currency: string;
  timezone: string;
  language: string;
  consultationDuration: string;
  notifyConsultations: boolean;
  notifyPayments: boolean;
  paymentMethods: Record<AdminPaymentMethodKey, boolean>;
}

export const PAYMENT_METHOD_KEYS: AdminPaymentMethodKey[] = [
  "KBZPay",
  "CB Pay",
  "AYA Pay",
  "Wave Pay",
  "Bank Transfer",
];

export const DEFAULT_ADMIN_SETTINGS: AdminSettingsState = {
  displayName: SITE_BRAND.name,
  currency: "MMK",
  timezone: "Asia/Yangon",
  language: "English",
  consultationDuration: "30 minutes",
  notifyConsultations: true,
  notifyPayments: true,
  paymentMethods: {
    KBZPay: true,
    "CB Pay": true,
    "AYA Pay": true,
    "Wave Pay": true,
    "Bank Transfer": true,
  },
};

export const SETTINGS_CURRENCY_OPTIONS = [
  { value: "MMK", label: "MMK - Myanmar Kyat" },
  { value: "USD", label: "USD - US Dollar" },
];

export const SETTINGS_TIMEZONE_OPTIONS = [
  { value: "Asia/Yangon", label: "Asia/Yangon (UTC+6:30)" },
  { value: "Asia/Bangkok", label: "Asia/Bangkok (UTC+7:00)" },
  { value: "UTC", label: "UTC (UTC+0:00)" },
];

export const SETTINGS_LANGUAGE_OPTIONS = [
  { value: "English", label: "English" },
  { value: "Myanmar", label: "Myanmar (Burmese)" },
];

export const SETTINGS_DURATION_OPTIONS = [
  { value: "30 minutes", label: "30 minutes" },
  { value: "45 minutes", label: "45 minutes" },
  { value: "60 minutes", label: "60 minutes" },
];

export const ADMIN_DYNAMIC_SECTION_COPY = {
  description: `All records, permissions, and administrative workflows for this section are active and synchronizing in real time across the ${SITE_BRAND.name} learning platform.`,
  primaryActionLabel: "Return to Overview",
  primaryActionHref: "/admin",
  secondaryActionLabel: "View Students",
  secondaryActionHref: "/admin/students",
} as const;
