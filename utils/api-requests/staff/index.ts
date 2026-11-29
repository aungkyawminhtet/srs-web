import { apiRequest } from "@/utils/axios";
import type {
  StaffAccountItem,
  CreateStaffPayload,
  UpdateStaffPayload,
} from "@/lib/api/types";

export async function getStaffList(token?: string | null): Promise<StaffAccountItem[]> {
  const response = await apiRequest(token).get<{ con: boolean; data: StaffAccountItem[] }>(
    "/users/staff"
  );
  return response.data.data;
}

export async function createStaffAccount(
  data: CreateStaffPayload,
  token?: string | null
): Promise<StaffAccountItem> {
  const response = await apiRequest(token).post<{ con: boolean; data: StaffAccountItem }>(
    "/users/staff",
    data
  );
  return response.data.data;
}

export async function updateStaffAccount(
  id: string,
  data: UpdateStaffPayload,
  token?: string | null
): Promise<StaffAccountItem> {
  const response = await apiRequest(token).put<{ con: boolean; data: StaffAccountItem }>(
    `/users/staff/${id}`,
    data
  );
  return response.data.data;
}

export async function deleteStaffAccount(
  id: string,
  token?: string | null
): Promise<{ _id: string }> {
  const response = await apiRequest(token).delete<{ con: boolean; data: { _id: string } }>(
    `/users/staff/${id}`
  );
  return response.data.data;
}
