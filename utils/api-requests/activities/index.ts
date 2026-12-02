import { apiRequest } from "@/utils/axios";
import type { ActivityLogItem } from "@/lib/api/types";

export interface ActivitiesFilterParams {
  category?: string;
  result?: string;
  limit?: number;
}

export async function getActivityList(
  filters?: ActivitiesFilterParams,
  token?: string | null
): Promise<ActivityLogItem[]> {
  const params: Record<string, string | number> = {};
  if (filters?.category && filters.category !== "all") {
    params.category = filters.category;
  }
  if (filters?.result && filters.result !== "all") {
    params.result = filters.result;
  }
  if (filters?.limit) {
    params.limit = filters.limit;
  }

  const response = await apiRequest(token).get<{
    con: boolean;
    data: ActivityLogItem[];
  }>("/activities", { params });
  return Array.isArray(response.data?.data) ? response.data.data : [];
}
