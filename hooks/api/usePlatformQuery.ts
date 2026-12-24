import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getPlatformPosts,
  getPlatformPostDetail,
  createPlatformPost,
  updatePlatformPost,
  deletePlatformPost,
  getSiteContact,
  updateSiteContact,
  PlatformPostsFilter,
} from "@/utils/api-requests/platform";
import type {
  CreatePlatformPostPayload,
  SiteContactInfo,
} from "@/lib/api/types";
import { broadcastDbSync } from "@/providers/QueryProvider";
import { queryKeys } from "./queryKeys";

export function usePlatformPostsQuery(
  filters?: PlatformPostsFilter,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.platform.posts(filters),
    queryFn: () => getPlatformPosts(filters),
    enabled,
  });
}

export function usePlatformPostDetailQuery(idOrSlug: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.platform.postDetail(idOrSlug),
    queryFn: () => getPlatformPostDetail(idOrSlug),
    enabled: Boolean(idOrSlug) && enabled,
  });
}

export function useCreatePlatformPostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePlatformPostPayload) =>
      createPlatformPost(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("platform");
    },
  });
}

export function useUpdatePlatformPostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CreatePlatformPostPayload>;
    }) => updatePlatformPost(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("platform");
    },
  });
}

export function useDeletePlatformPostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePlatformPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("platform");
    },
  });
}

export function useSiteContactQuery() {
  return useQuery({
    queryKey: queryKeys.platform.contact,
    queryFn: () => getSiteContact(),
  });
}

export function useUpdateSiteContactMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<SiteContactInfo>) =>
      updateSiteContact(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.contact });
      queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      broadcastDbSync("platform");
    },
  });
}
