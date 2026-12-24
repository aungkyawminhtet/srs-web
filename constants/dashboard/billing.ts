import { DEFAULT_SITE_CONTACT, SITE_BRAND } from "@/constants/site";

export const BILLING_PAGE_HEADER = {
  title: "Billing",
  ctaLabel: "New Enrollment",
  ctaHref: "/dashboard/enrollment",
  searchPlaceholder: "Search invoice, program, method...",
} as const;

export const BILLING_STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

export const BILLING_TABLE_HEADERS = [
  { label: "Invoice", align: "left" },
  { label: "Program", align: "left" },
  { label: "Date", align: "left" },
  { label: "Amount", align: "left" },
  { label: "Method", align: "left" },
  { label: "Status", align: "left" },
  { label: "Receipt", align: "right" },
] as const;

export const BILLING_STATUS_BADGE_CLASSES: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize",
  rejected: "bg-rose-50 text-rose-700 border-rose-200 capitalize",
  pending: "bg-amber-50 text-amber-800 border-amber-200 capitalize",
};

export const BILLING_EMPTY_STATE = {
  message: "No payment records yet.",
} as const;

export const BILLING_INVOICE_META = {
  issuerName: SITE_BRAND.fullName,
  issuerAddress: DEFAULT_SITE_CONTACT.address,
  issuerEmail: DEFAULT_SITE_CONTACT.email,
  issuerPhone: DEFAULT_SITE_CONTACT.formattedPhone,
  defaultCurrency: "MMK",
  backLabel: "Back to Billing",
  backHref: "/dashboard/billing",
  printLabel: "Print / Download PDF",
  notFoundTitle: "Invoice Not Found",
  notFoundDescription: "We could not locate this billing record.",
} as const;
