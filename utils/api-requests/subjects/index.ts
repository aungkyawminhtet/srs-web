import { apiRequest } from "@/utils/axios";
import type { SubjectItem } from "@/lib/api/types";

export interface SubjectPayload {
  name: string;
  title?: string;
  code: string;
  description: string;
  category?: string;
  programId?: string;
  programIds?: string[];
  gradeLevel?: string;
  color?: string;
  icon?: string;
  iconName?: string;
  programsCount?: number;
  status?: "active" | "archived";
}

export interface SubjectsFilterParams {
  category?: string;
  status?: string;
  programId?: string;
  search?: string;
}

/**
 * Get all subjects with optional filters
 */
export async function getSubjectList(
  params?: SubjectsFilterParams,
  token?: string | null
): Promise<SubjectItem[]> {
  const response = await apiRequest(token).get<{ con: boolean; data: SubjectItem[] }>("/subjects", {
    params,
  });
  return response.data.data;
}

/**
 * Get single subject by ID or Code
 */
export async function getSubjectDetail(id: string, token?: string | null): Promise<SubjectItem> {
  const response = await apiRequest(token).get<{ con: boolean; data: SubjectItem }>(`/subjects/${id}`);
  return response.data.data;
}

/**
 * Create a new subject
 */
export async function createSubject(
  data: SubjectPayload,
  token?: string | null
): Promise<SubjectItem> {
  const response = await apiRequest(token).post<{ con: boolean; data: SubjectItem }>("/subjects", data);
  return response.data.data;
}

/**
 * Update an existing subject
 */
export async function updateSubject(
  id: string,
  data: Partial<SubjectPayload>,
  token?: string | null
): Promise<SubjectItem> {
  const response = await apiRequest(token).put<{ con: boolean; data: SubjectItem }>(`/subjects/${id}`, data);
  return response.data.data;
}

/**
 * Delete a subject
 */
export async function deleteSubject(id: string, token?: string | null): Promise<{ id: string }> {
  const response = await apiRequest(token).delete<{ con: boolean; data: { id: string } }>(`/subjects/${id}`);
  return response.data.data;
}
