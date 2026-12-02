import { apiRequest } from "@/utils/axios";
import type {
  ConsultationItem,
  CreateConsultationPayload,
  UpdateConsultationPayload,
} from "@/lib/api/types";

export async function getConsultations(
  params?: { status?: string },
  token?: string | null
): Promise<ConsultationItem[]> {
  const response = await apiRequest(token).get<{
    con: boolean;
    data: ConsultationItem[];
  }>("/consultations", { params });
  return response.data.data;
}

export async function createConsultation(
  payload: CreateConsultationPayload
): Promise<ConsultationItem> {
  const response = await apiRequest(null).post<{
    con: boolean;
    data: ConsultationItem;
  }>("/consultations", payload);
  return response.data.data;
}

export async function updateConsultation(
  id: string,
  payload: UpdateConsultationPayload,
  token?: string | null
): Promise<ConsultationItem> {
  const response = await apiRequest(token).patch<{
    con: boolean;
    data: ConsultationItem;
  }>(`/consultations/${id}`, payload);
  return response.data.data;
}

export async function markAllConsultationsRead(
  token?: string | null
): Promise<{ ok: boolean }> {
  const response = await apiRequest(token).patch<{
    con: boolean;
    data: { ok: boolean };
  }>("/consultations/mark-read");
  return response.data.data;
}

export async function deleteConsultation(
  id: string,
  token?: string | null
): Promise<{ _id: string }> {
  const response = await apiRequest(token).delete<{
    con: boolean;
    data: { _id: string };
  }>(`/consultations/${id}`);
  return response.data.data;
}
