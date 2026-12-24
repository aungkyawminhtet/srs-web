/**
 * Master Static Constants Barrel
 *
 * Only non-database static content belongs in `constants/` — brand copy,
 * hero slides, FAQs, navigation links, filter/dropdown options, table headers,
 * and owner banking details. All entity records (programs, subjects, tutors,
 * enrollments, schedules, assignments, library items, consultations, platform
 * posts, and site contact info) are loaded from the database via `@/hooks/api`.
 */

export * as siteConstants from "./site";
export * as homeConstants from "./home";
export * as aboutConstants from "./about";
export * as activitiesConstants from "./activities";
export * as authConstants from "./auth";
export * as collegePathwayConstants from "./college-pathway";
export * as consultationConstants from "./consultation";
export * as contactConstants from "./contact";
export * as programsConstants from "./programs";
export * as resourcesConstants from "./resources";
export * as subjectsConstants from "./subjects";
export * as tutorsConstants from "./tutors";

export * from "./admin";
export * from "./dashboard";
export * from "./instructor";
