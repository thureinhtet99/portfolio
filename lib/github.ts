import * as z from "zod";
import type { GitHubContributor } from "@/types/index.type";
import { parseRepo } from "./github-repo";

const repoResponseSchema = z.object({ stargazers_count: z.number() });

/** Headers for api.github.com; sends `GITHUB_TOKEN` when set to lift rate limits. */
export function githubHeaders(): HeadersInit {
  return {
    Accept: "application/vnd.github.v3+json",
    ...(process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
      : {}),
  };
}

/** Star count of the repository at `url`; 0 when it is not a GitHub URL or GitHub is unreachable. */
export async function getRepoStars(url?: string | null): Promise<number> {
  const parsed = parseRepo(url);
  if (!parsed) return 0;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      {
        headers: githubHeaders(),
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) return 0;

    const data = repoResponseSchema.safeParse(await res.json());
    return data.success ? data.data.stargazers_count : 0;
  } catch {
    return 0;
  }
}

const contributorsSchema = z.array(
  z.object({
    login: z.string(),
    avatar_url: z.string(),
    html_url: z.string(),
    contributions: z.number(),
    type: z.string(),
  }),
);

export type RepoContributors =
  | { ok: true; contributors: GitHubContributor[] }
  | { ok: false; status: 404 | 502; error: string };

/** The top 10 human contributors of a GitHub repository, cached for a day. */
export async function getRepoContributors(
  owner: string,
  repo: string,
): Promise<RepoContributors> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contributors?per_page=10`,
      {
        headers: githubHeaders(),
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) {
      // Our own status: a GitHub 403 (rate limit) is not the caller's 403.
      return {
        ok: false,
        status: res.status === 404 ? 404 : 502,
        error: "Failed to fetch contributors",
      };
    }

    const parsed = contributorsSchema.safeParse(await res.json());
    if (!parsed.success) {
      return {
        ok: false,
        status: 502,
        error: "Unexpected response from GitHub",
      };
    }

    return {
      ok: true,
      contributors: parsed.data
        .filter((c) => c.type === "User")
        .map(({ login, avatar_url, html_url, contributions }) => ({
          login,
          avatar_url,
          html_url,
          contributions,
        })),
    };
  } catch {
    return { ok: false, status: 502, error: "Failed to fetch contributors" };
  }
}
