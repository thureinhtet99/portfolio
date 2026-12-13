/** TanStack Query keys, in one place so a mutation can invalidate what a read cached. */
export const queryKeys = {
  resource: (resource: string) => ["resource", resource] as const,
  settings: ["settings"] as const,
  chatSettings: ["chat-settings"] as const,
  githubContributors: (owner: string, repo: string) =>
    ["github-contributors", owner, repo] as const,
};
