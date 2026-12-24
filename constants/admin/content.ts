import type { LibraryItem } from "@/lib/api/types";

export interface LearningContentFormState {
  title: string;
  courseTitle: string;
  fileType: LibraryItem["fileType"];
  fileUrl: string;
  fileSize: string;
}

export const CONTENT_FILE_TYPE_FILTER_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "pdf", label: "PDF Document" },
  { value: "document", label: "Worksheet / Doc" },
  { value: "video", label: "Video Lesson" },
  { value: "image", label: "Visual / Diagram" },
];

export const CONTENT_FILE_TYPE_OPTIONS: Array<{
  value: LibraryItem["fileType"];
  label: string;
}> = [
  { value: "pdf", label: "PDF Document" },
  { value: "document", label: "Worksheet / Document" },
  { value: "video", label: "Video Lesson" },
  { value: "image", label: "Image / Reference" },
];

export const CONTENT_TABLE_HEADERS = [
  { key: "resource", label: "Resource", align: "left" as const },
  { key: "course", label: "Program / Course", align: "left" as const },
  { key: "type", label: "File Type", align: "left" as const },
  { key: "size", label: "Size", align: "left" as const },
  { key: "uploaded", label: "Added", align: "left" as const },
  { key: "actions", label: "Actions", align: "right" as const },
];

export function createDefaultLearningContentForm(): LearningContentFormState {
  return {
    title: "",
    courseTitle: "",
    fileType: "pdf",
    fileUrl: "",
    fileSize: "",
  };
}

export function getContentFileTypeBadgeClass(
  fileType: LibraryItem["fileType"]
): string {
  switch (fileType) {
    case "pdf":
      return "bg-rose-50 text-rose-700 border-rose-200 uppercase";
    case "video":
      return "bg-purple-50 text-purple-700 border-purple-200 uppercase";
    case "image":
      return "bg-sky-50 text-sky-700 border-sky-200 uppercase";
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200 uppercase";
  }
}

export function formatFileSizeBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
