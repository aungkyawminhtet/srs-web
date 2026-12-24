export const LIBRARY_PAGE_HEADER = {
  title: "Learning library",
  searchPlaceholder: "Search title or course...",
} as const;

export const LIBRARY_TYPE_FILTERS = [
  { value: "all", label: "All Materials" },
  { value: "pdf", label: "PDF" },
  { value: "document", label: "Document" },
  { value: "image", label: "Image / Diagram" },
  { value: "video", label: "Video" },
  { value: "saved", label: "Saved" },
];

export const LIBRARY_TABLE_HEADERS = [
  { label: "Resource", align: "left" },
  { label: "Course", align: "left" },
  { label: "Type", align: "left" },
  { label: "Uploaded By", align: "left" },
  { label: "Actions", align: "right" },
] as const;

export const LIBRARY_FILE_TYPE_BADGES: Record<string, string> = {
  pdf: "bg-rose-50 text-rose-700 border-rose-200",
  document: "bg-sky-50 text-sky-700 border-sky-200",
  image: "bg-amber-50 text-amber-800 border-amber-200",
  video: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export const LIBRARY_EMPTY_STATE = {
  message: "No learning materials available yet.",
} as const;

export const LIBRARY_DETAIL_LABELS = {
  backLabel: "Back to Learning Library",
  backHref: "/dashboard/library",
  notFoundTitle: "Resource Not Found",
  notFoundDescription: "This learning resource could not be found in the library.",
  openExternalLabel: "Open / Download Resource",
  saveLabel: "Save to Bookmarks",
  savedLabel: "Saved in Bookmarks",
  previewHeading: "Resource Preview & Details",
} as const;
