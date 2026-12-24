import { DEFAULT_BANKING_OPTIONS, type BankingAccountOption } from "@/constants/site";

export const ENROLLMENT_BANKING_OPTIONS: BankingAccountOption[] =
  DEFAULT_BANKING_OPTIONS;

export const DEFAULT_SELECTED_BANK =
  DEFAULT_BANKING_OPTIONS[0]?.id ?? "KBZ Pay";

export const LEVEL_OPTIONS = [
  { value: "Level 1", label: "Level 1" },
  { value: "Level 2", label: "Level 2" },
  { value: "Level 3", label: "Level 3" },
  { value: "Level 1+2", label: "Level 1+2" },
];

export const SECTION_OPTIONS = [
  { value: "Section 1", label: "Section 1" },
  { value: "Section 2", label: "Section 2" },
  { value: "Section 3", label: "Section 3" },
  { value: "One-on-One", label: "One-on-One" },
];

export const ENROLLMENT_DEFAULTS = {
  level: "Level 1",
  section: "Section 1",
  currency: "MMK",
} as const;

export const ENROLLMENT_PAGE_COPY = {
  title: "Enrollment",
  loadingText: "Loading enrollment...",
  emptyProgramsText: "No active programs are available for enrollment yet.",
  programLabel: "Select Class / Program",
  levelLabel: "Level",
  sectionLabel: "Section",
  messengerLabel: "FB Messenger Name (Student / Parent)",
  messengerPlaceholder: "Enter Facebook Messenger name",
  paymentMethodLabel: "Payment Method",
  totalTuitionLabel: "Total Tuition",
  payerNameLabel: "Payer Name",
  paymentDateLabel: "Payment Date",
  receiptLabel: "Payment Receipt Screenshot",
  receiptUploadHint: "Upload receipt image",
  submitLabel: "Submit Enrollment",
  submittingLabel: "Submitting...",
  missingProgramError: "Please select an available program.",
  missingReceiptError: "Please upload your payment receipt screenshot.",
  successTitle: "Enrollment Submitted",
  viewBillingLabel: "View Billing",
  viewBillingHref: "/dashboard/billing",
  myLearningLabel: "My Learning",
  myLearningHref: "/dashboard/my-learning",
} as const;
