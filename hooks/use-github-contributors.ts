"use client";

import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { GitHubContributor } from "@/types/index.type";
import { useQuery } from "@tanstack/react-query";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function useGithubContributors(org: string, repo: string) {
  return useQuery({
    queryKey: queryKeys.githubContributors(org, repo),
    queryFn: () =>
      apiRequest<GitHubContributor[]>(
        `/api/github/contributors?owner=${encodeURIComponent(org)}&repo=${encodeURIComponent(repo)}`,
        undefined,
        "Failed to fetch contributors",
      ),
    staleTime: ONE_DAY_MS,
    enabled: !!org && !!repo,
    // A rate-limited or missing repo will not fix itself in a few seconds.
    retry: false,
  });
}
