/** `owner` and `repo` from a github.com repository URL, or null for anything else. */
export function parseRepo(
  url?: string | null,
): { owner: string; repo: string } | null {
  if (!url) return null;

  try {
    const { hostname, pathname } = new URL(url);
    if (hostname !== "github.com" && hostname !== "www.github.com") return null;

    const [owner, repo] = pathname.split("/").filter(Boolean);
    if (!owner || !repo) return null;

    return { owner, repo: repo.replace(/\.git$/, "") };
  } catch {
    return null;
  }
}
