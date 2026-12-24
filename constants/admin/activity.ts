import type { ActivityLogItem } from "@/lib/api/types";

export const ACTIVITY_CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "Role", label: "Role" },
  { value: "Payment", label: "Payment" },
  { value: "Consultation", label: "Consultation" },
  { value: "User", label: "User" },
  { value: "Program", label: "Program" },
  { value: "Subject", label: "Subject" },
  { value: "Tutor", label: "Tutor" },
  { value: "Schedule", label: "Schedule" },
];

export const ACTIVITY_RESULT_OPTIONS = [
  { value: "all", label: "All" },
  { value: "Approved", label: "Approved" },
  { value: "Completed", label: "Completed" },
  { value: "Created", label: "Created" },
  { value: "Updated", label: "Updated" },
  { value: "Pending", label: "Pending" },
  { value: "Rejected", label: "Rejected" },
  { value: "Deleted", label: "Deleted" },
];

export const ACTIVITY_POSITIVE_RESULTS: ActivityLogItem["result"][] = [
  "Approved",
  "Completed",
  "Created",
  "Updated",
];

export const ACTIVITY_NEGATIVE_RESULTS: ActivityLogItem["result"][] = [
  "Rejected",
  "Deleted",
];

export const ACTIVITY_TABLE_HEADERS = [
  { key: "time", label: "Time", align: "left" as const },
  { key: "event", label: "Event", align: "left" as const },
  { key: "record", label: "Record", align: "left" as const },
  { key: "actor", label: "Actor", align: "left" as const },
  { key: "category", label: "Category", align: "left" as const },
  { key: "result", label: "Result", align: "left" as const },
  { key: "actions", label: "Actions", align: "right" as const },
];

export const ACTIVITY_CSV_HEADERS = [
  "Event Code",
  "Time",
  "Event",
  "Record",
  "Actor",
  "Role",
  "Category",
  "Result",
  "Details",
];

export function getActivityResultBadgeClass(
  result: ActivityLogItem["result"]
): string {
  switch (result) {
    case "Approved":
    case "Completed":
    case "Created":
    case "Updated":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Rejected":
    case "Deleted":
      return "bg-rose-100 text-rose-800 border-rose-200";
    default:
      return "bg-amber-100 text-amber-800 border-amber-200";
  }
}
