import { useQuery } from "@tanstack/react-query";
import {
  getActivityList,
  ActivitiesFilterParams,
} from "@/utils/api-requests/activities";
import { queryKeys } from "./queryKeys";

export function useActivitiesQuery(
  filters?: ActivitiesFilterParams,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.activities.list(filters),
    queryFn: () => getActivityList(filters),
    enabled,
    refetchInterval: enabled ? 60_000 : false,
    refetchIntervalInBackground: false,
  });
}
