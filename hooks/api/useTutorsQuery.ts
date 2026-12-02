import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getTutorList,
  getTutorDetail,
  getMyTutorProfile,
  updateMyTutorProfile,
  createTutor,
  updateTutor,
  deleteTutor,
  TutorPayload,
  TutorsFilterParams,
} from "@/utils/api-requests/tutors";
import { broadcastDbSync } from "@/providers/QueryProvider";
import { queryKeys } from "./queryKeys";

export function useTutorsQuery(filters?: TutorsFilterParams) {
  return useQuery({
    queryKey: queryKeys.tutors.list(filters),
    queryFn: () => getTutorList(filters),
  });
}

export function useTutorDetailQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.tutors.detail(id),
    queryFn: () => getTutorDetail(id),
    enabled: Boolean(id),
  });
}

export function useCreateTutorMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TutorPayload) => createTutor(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tutors.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.subjects.all });
      broadcastDbSync("tutors");
    },
  });
}

export function useUpdateTutorMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<TutorPayload> }) =>
      updateTutor(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tutors.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tutors.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.subjects.all });
      broadcastDbSync("tutors");
    },
  });
}

export function useDeleteTutorMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTutor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tutors.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.subjects.all });
      broadcastDbSync("tutors");
    },
  });
}

export function useMyTutorProfileQuery(enabled: boolean = true) {
  return useQuery({
    queryKey: ["tutors", "me"] as const,
    queryFn: () => getMyTutorProfile(),
    enabled,
  });
}

export function useUpdateMyTutorProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      payload: Partial<
        Pick<
          TutorPayload,
          "availability" | "sessionIncludes" | "bio" | "title" | "education" | "gradeRange" | "languages"
        >
      >
    ) => updateMyTutorProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(["tutors", "me"], updated);
      queryClient.invalidateQueries({ queryKey: queryKeys.tutors.all });
      if (updated?._id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.tutors.detail(updated._id) });
      }
      broadcastDbSync("tutors");
    },
  });
}
