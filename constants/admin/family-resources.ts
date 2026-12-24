export interface FamilyResourceFormState {
  title: string;
  category: string;
  metricBadge: string;
  summary: string;
  content: string;
  imageUrl: string;
  externalUrl: string;
  isPublished: boolean;
}

export const FAMILY_RESOURCE_CATEGORIES = [
  "Parent Guide",
  "Study Tips",
  "Exam Prep",
  "School Navigation",
  "General",
];

export const FAMILY_RESOURCE_STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
];

export const FAMILY_RESOURCE_TABLE_HEADERS = [
  { key: "resource", label: "Resource", align: "left" as const },
  { key: "category", label: "Category", align: "left" as const },
  { key: "readTime", label: "Read Time", align: "left" as const },
  { key: "status", label: "Status", align: "left" as const },
  { key: "actions", label: "Actions", align: "right" as const },
];

export function createDefaultFamilyResourceForm(): FamilyResourceFormState {
  return {
    title: "",
    category: FAMILY_RESOURCE_CATEGORIES[0],
    metricBadge: "5 min read",
    summary: "",
    content: "",
    imageUrl: "",
    externalUrl: "",
    isPublished: true,
  };
}
