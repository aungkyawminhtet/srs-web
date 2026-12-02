import { apiRequest } from "@/utils/axios";
import type { ProgramItem } from "@/lib/api/types";

export interface ProgramPayload {
  title: string;
  slug?: string;
  subject?: string;
  subjectId?: string;
  subjectIds?: string[];
  curriculum?: string;
  category?: string;
  gradeLevel?: string;
  level?: string;
  format?: string;
  description?: string;
  headline?: string;
  overview?: string;
  tuitionFee?: number;
  price?: number;
  currency?: string;
  priceText?: string;
  duration?: string;
  scheduleOptions?: string;
  thumbnail?: string;
  iconName?: string;
  tutorName?: string;
  tutorRole?: string;
  tutorAvatar?: string;
  tutorId?: string;
  instructorIds?: string[];
  lessonsCount?: number;
  subjectsCount?: number;
  features?: string[];
  status?: "active" | "draft" | "archived";
  isActive?: boolean;
  syllabus?: {
    moduleNumber?: number;
    title: string;
    desc?: string;
    description?: string;
    hours?: number;
    topics?: string[];
    status?: "pending" | "in_progress" | "completed";
  }[];
}

export interface ProgramsFilterParams {
  subject?: string;
  curriculum?: string;
  gradeLevel?: string;
  level?: string;
  status?: string;
  search?: string;
  all?: string;
}

/**
 * Get all programs with optional filters
 */
export async function getProgramList(
  params?: ProgramsFilterParams,
  token?: string | null
): Promise<ProgramItem[]> {
  const response = await apiRequest(token).get<{ con: boolean; data: ProgramItem[] }>("/programs", {
    params,
  });
  return response.data.data;
}

/**
 * Get program by ID or Slug
 */
export async function getProgramDetail(id: string, token?: string | null): Promise<ProgramItem> {
  const response = await apiRequest(token).get<{ con: boolean; data: ProgramItem }>(`/programs/${id}`);
  return response.data.data;
}

/**
 * Create a new program
 */
export async function createProgram(
  data: ProgramPayload,
  token?: string | null
): Promise<ProgramItem> {
  const response = await apiRequest(token).post<{ con: boolean; data: ProgramItem }>("/programs", data);
  return response.data.data;
}

/**
 * Update an existing program
 */
export async function updateProgram(
  id: string,
  data: Partial<ProgramPayload>,
  token?: string | null
): Promise<ProgramItem> {
  const response = await apiRequest(token).put<{ con: boolean; data: ProgramItem }>(`/programs/${id}`, data);
  return response.data.data;
}

/**
 * Delete a program
 */
export async function deleteProgram(id: string, token?: string | null): Promise<{ id: string }> {
  const response = await apiRequest(token).delete<{ con: boolean; data: { id: string } }>(`/programs/${id}`);
  return response.data.data;
}
