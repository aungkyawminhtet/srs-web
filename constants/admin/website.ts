import { SITE_BRAND } from "@/constants/site";

export type WebsitePageState = "Published" | "Ready for review";

export interface SitePageItem {
  id: string;
  title: string;
  route: string;
  locale: string;
  version: string;
  state: WebsitePageState;
  editedBy: string;
}

export const SITE_PAGES: SitePageItem[] = [
  {
    id: "PG-1",
    title: "Home",
    route: "/",
    locale: "English",
    version: "v3.0",
    state: "Published",
    editedBy: "Jamie Lee",
  },
  {
    id: "PG-2",
    title: "Programs",
    route: "/programs",
    locale: "English",
    version: "v2.4",
    state: "Published",
    editedBy: "Sofia Diaz",
  },
  {
    id: "PG-3",
    title: "Subjects",
    route: "/subjects",
    locale: "English",
    version: "v2.1",
    state: "Published",
    editedBy: "Jamie Lee",
  },
  {
    id: "PG-4",
    title: "Tutors",
    route: "/tutors",
    locale: "English",
    version: "v1.8",
    state: "Published",
    editedBy: "Avery Stone",
  },
  {
    id: "PG-5",
    title: `About ${SITE_BRAND.name}`,
    route: "/about",
    locale: "English",
    version: "v1.2",
    state: "Published",
    editedBy: "Jamie Lee",
  },
  {
    id: "PG-6",
    title: "Activities & Achievements",
    route: "/activities",
    locale: "English",
    version: "v1.5",
    state: "Published",
    editedBy: "Morgan Reed",
  },
];

export const WEBSITE_STATE_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "Published", label: "Published" },
  { value: "Ready for review", label: "Ready for review" },
];

export const WEBSITE_TABLE_HEADERS = [
  { key: "page", label: "Page", align: "left" as const },
  { key: "route", label: "Route", align: "left" as const },
  { key: "locale", label: "Locale", align: "left" as const },
  { key: "version", label: "Version", align: "left" as const },
  { key: "state", label: "State", align: "left" as const },
  { key: "editedBy", label: "Edited By", align: "left" as const },
  { key: "action", label: "Action", align: "right" as const },
];

export function getWebsiteStateBadgeClass(state: WebsitePageState): string {
  return state === "Published"
    ? "bg-emerald-100 text-emerald-800"
    : "bg-amber-100 text-amber-800";
}
