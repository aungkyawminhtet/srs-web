import { apiRequest } from "@/utils/axios";
import type {
  CreatePlatformPostPayload,
  PlatformPostItem,
  SiteContactInfo,
} from "@/lib/api/types";

export interface PlatformPostsFilter {
  type?: "activity" | "achievement" | "resource";
  published?: boolean;
  search?: string;
}

export async function getPlatformPosts(
  filters?: PlatformPostsFilter,
  token?: string | null
): Promise<PlatformPostItem[]> {
  const params: Record<string, string> = {};
  if (filters?.type) params.type = filters.type;
  if (filters?.published) params.published = "true";
  if (filters?.search) params.search = filters.search;

  const response = await apiRequest(token ?? null).get<{
    con: boolean;
    data: PlatformPostItem[];
  }>("/platform/posts", { params });
  return Array.isArray(response.data?.data) ? response.data.data : [];
}

export async function getPlatformPostDetail(
  idOrSlug: string,
  token?: string | null
): Promise<PlatformPostItem | null> {
  if (!idOrSlug) return null;
  try {
    const response = await apiRequest(token ?? null).get<{
      con: boolean;
      data: PlatformPostItem;
    }>(`/platform/posts/${encodeURIComponent(idOrSlug)}`);
    return response.data?.data ?? null;
  } catch {
    const allPosts = await getPlatformPosts(undefined, token);
    return (
      allPosts.find((p) => p._id === idOrSlug || p.slug === idOrSlug) ?? null
    );
  }
}

export async function createPlatformPost(
  payload: CreatePlatformPostPayload,
  token?: string | null
): Promise<PlatformPostItem> {
  const response = await apiRequest(token).post<{
    con: boolean;
    data: PlatformPostItem;
  }>("/platform/posts", payload);
  return response.data.data;
}

export async function updatePlatformPost(
  id: string,
  payload: Partial<CreatePlatformPostPayload>,
  token?: string | null
): Promise<PlatformPostItem> {
  const response = await apiRequest(token).put<{
    con: boolean;
    data: PlatformPostItem;
  }>(`/platform/posts/${id}`, payload);
  return response.data.data;
}

export async function deletePlatformPost(
  id: string,
  token?: string | null
): Promise<{ _id: string }> {
  const response = await apiRequest(token).delete<{
    con: boolean;
    data: { _id: string };
  }>(`/platform/posts/${id}`);
  return response.data.data;
}

export async function getSiteContact(): Promise<SiteContactInfo> {
  const response = await apiRequest(null).get<{
    con: boolean;
    data: SiteContactInfo;
  }>("/platform/contact");
  return response.data.data;
}

export async function updateSiteContact(
  payload: Partial<SiteContactInfo>,
  token?: string | null
): Promise<SiteContactInfo> {
  const response = await apiRequest(token).put<{
    con: boolean;
    data: SiteContactInfo;
  }>("/platform/contact", payload);
  return response.data.data;
}
