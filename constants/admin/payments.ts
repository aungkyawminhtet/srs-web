import type { EnrollmentItem } from "@/lib/api/types";

export interface SelectOption {
  value: string;
  label: string;
}

export const PAYMENT_STATUS_OPTIONS: SelectOption[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export const PAYMENT_METHOD_OPTIONS: SelectOption[] = [
  { value: "all", label: "All" },
  { value: "KBZPay", label: "KBZPay" },
  { value: "KBZ Pay", label: "KBZ Pay" },
  { value: "KBZ Mobile Banking", label: "KBZ Mobile Banking" },
  { value: "Wave Pay", label: "Wave Pay" },
  { value: "CB Pay", label: "CB Pay" },
  { value: "AYA Pay", label: "AYA Pay" },
  { value: "AYA Mobile Banking", label: "AYA Mobile Banking" },
  { value: "Bank Transfer", label: "Bank Transfer" },
];

export const PAYMENT_TABLE_HEADERS = [
  { key: "invoice", label: "Invoice", align: "left" as const },
  { key: "student", label: "Student", align: "left" as const },
  { key: "program", label: "Program", align: "left" as const },
  { key: "amount", label: "Amount", align: "left" as const },
  { key: "method", label: "Method", align: "left" as const },
  { key: "date", label: "Date", align: "left" as const },
  { key: "status", label: "Status", align: "left" as const },
  { key: "actions", label: "Actions", align: "right" as const },
];

export const PAYMENT_CSV_HEADERS = [
  "Invoice",
  "Student",
  "Email",
  "Program",
  "Amount (MMK)",
  "Method",
  "Date",
  "Status",
];

export const PAYMENT_LABELS = {
  pageTitle: "Payments",
  exportCsv: "Export CSV",
  searchPlaceholder: "Search invoice, student, course...",
  emptyState: "No payment records found.",
  kpiTotalInvoices: "Total Invoices",
  kpiVerifiedRevenue: "Verified Revenue",
  kpiApproved: "Approved",
  kpiPendingReview: "Pending Review",
  currencyUnit: "MMK",
} as const;

interface ExtendedEnrollmentFields {
  amount?: number;
  invoiceNumber?: string;
  receiptImage?: string;
}

export function extractEntityId(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
}

export function getPaymentAmount(item: EnrollmentItem): number {
  const ext = item as EnrollmentItem & ExtendedEnrollmentFields;
  return Number(ext.amount ?? item.amountPaid ?? 0);
}

export function getPaymentInvoice(item: EnrollmentItem): string {
  const ext = item as EnrollmentItem & ExtendedEnrollmentFields;
  return (
    ext.invoiceNumber || `INV-${String(item._id).slice(-6).toUpperCase()}`
  );
}

export function getPaymentReceipt(item: EnrollmentItem): string {
  const ext = item as EnrollmentItem & ExtendedEnrollmentFields;
  return String(ext.receiptImage || item.paymentSlipUrl || "");
}

export function getPaymentStatusBadgeClass(
  status: EnrollmentItem["status"]
): string {
  if (status === "approved" || status === "completed") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize";
  }
  if (status === "rejected") {
    return "bg-rose-50 text-rose-700 border-rose-200 capitalize";
  }
  return "bg-amber-50 text-amber-800 border-amber-200 capitalize";
}
