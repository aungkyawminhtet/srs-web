import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  login,
  register,
  logout,
  refreshToken,
  getCurrentUser,
  updateCurrentUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
} from "@/utils/api-requests/auth";
import { broadcastDbSync } from "@/providers/QueryProvider";
import { queryKeys } from "./queryKeys";

export function useProfileQuery(enabled: boolean = true) {
  return useQuery({
    queryKey: queryKeys.auth.profile,
    queryFn: () => getCurrentUser(),
    enabled,
    retry: false,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateCurrentUser(payload),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.profile, user);
      queryClient.invalidateQueries({ queryKey: queryKeys.students.all });
      broadcastDbSync("students");
    },
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: LoginPayload) => login(credentials),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.profile, user);
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollments.my });
      queryClient.invalidateQueries({ queryKey: queryKeys.assignments.my });
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.profile, user);
      queryClient.invalidateQueries({ queryKey: queryKeys.students.all });
      broadcastDbSync("students");
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useRefreshTokenMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => refreshToken(),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.profile, user);
    },
  });
}
