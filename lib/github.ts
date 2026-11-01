import * as z from "zod";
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
