import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getConsultations,
  createConsultation,
  updateConsultation,
  markAllConsultationsRead,
  deleteConsultation,
} from "@/utils/api-requests/consultations";
import type {
  CreateConsultationPayload,
  UpdateConsultationPayload,
} from "@/lib/api/types";
import { broadcastDbSync } from "@/providers/QueryProvider";
import { queryKeys } from "./queryKeys";

export function useConsultationsQuery(
  filters?: { status?: string },
  enabled: boolean = true
) {
  return useQuery({
    queryKey: queryKeys.consultations.list(filters),
    queryFn: () => getConsultations(filters),
    enabled,
    refetchInterval: enabled ? 60_000 : false,
    refetchIntervalInBackground: false,
  });
}

export function useCreateConsultationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateConsultationPayload) =>
      createConsultation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.consultations.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("consultations");
    },
  });
}

export function useUpdateConsultationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateConsultationPayload;
    }) => updateConsultation(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.consultations.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("consultations");
    },
  });
}

export function useMarkAllConsultationsReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => markAllConsultationsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.consultations.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("consultations");
    },
  });
}

export function useDeleteConsultationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteConsultation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.consultations.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("consultations");
    },
  });
}
