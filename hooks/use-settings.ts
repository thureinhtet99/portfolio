"use client";

import { apiRequest, jsonRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const SETTINGS_ENDPOINT = "/api/settings";

/** Every setting as a `key → value` map (admin only). */
export function useSettings() {
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn: () =>
      apiRequest<Record<string, string>>(
        SETTINGS_ENDPOINT,
        undefined,
        "Failed to load settings",
      ),
  });
}

/** Saves several settings in one request. Errors are toasted; callers toast their own success. */
export function useSaveSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: Record<string, string>) =>
      apiRequest(
        SETTINGS_ENDPOINT,
        jsonRequest("POST", { settings }),
        "Failed to save settings",
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.settings }),
    onError: (error: Error) => toast.error(error.message),
  });
}
