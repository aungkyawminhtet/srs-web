import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getStaffList,
  createStaffAccount,
  updateStaffAccount,
  deleteStaffAccount,
} from "@/utils/api-requests/staff";
import type { CreateStaffPayload, UpdateStaffPayload } from "@/lib/api/types";
import { broadcastDbSync } from "@/providers/QueryProvider";
import { queryKeys } from "./queryKeys";

export function useStaffQuery(enabled: boolean = true) {
  return useQuery({
    queryKey: queryKeys.staff.list(),
    queryFn: () => getStaffList(),
    enabled,
  });
}

export function useCreateStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffPayload) => createStaffAccount(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("staff");
    },
  });
}

export function useUpdateStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateStaffPayload }) =>
      updateStaffAccount(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("staff");
    },
  });
}

export function useDeleteStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteStaffAccount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("staff");
    },
  });
}
