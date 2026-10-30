import type { Activity } from "@/components/ui/contribution-graph";
import { unstable_cache } from "next/cache";
import { fetchFromGitHub, fetchFromPublicApi } from "./fetch-contributions";

const DEFAULT_PUBLIC_API = "https://github-contributions-api.jogruber.de";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

// Tries GitHub's own API first (when GITHUB_TOKEN is set), then the public
// one. Throws when every source fails so `unstable_cache` never stores a
// failure as a result.
const fetchContributions = unstable_cache(
  async (username: string) => {
    const failures: string[] = [];

    const token = process.env.GITHUB_TOKEN;
    if (token) {
      try {
        return await fetchFromGitHub(username, token);
      } catch (error) {
        failures.push(`GitHub API: ${errorMessage(error)}`);
      }
    }

    try {
      return await fetchFromPublicApi(
        username,
        process.env.GITHUB_CONTRIBUTIONS_API_URL || DEFAULT_PUBLIC_API,
      );
    } catch (error) {
      failures.push(`public API: ${errorMessage(error)}`);
    }

    throw new Error(failures.join("; "));
  },
  ["github-contributions"],
  { revalidate: 86400 }, // Cache for 1 day (86400 seconds)
);

/**
 * Contributions for a GitHub user, cached for a day. Resolves to `null` when
 * no source answered (so the page can say so) instead of failing the page or
 * the build.
 */
export async function getCachedContributions(
  username: string,
): Promise<Activity[] | null> {
  try {
    const contributions = await fetchContributions(username);
    return contributions.length > 0 ? contributions : null;
  } catch (error) {
    console.error("Failed to load GitHub contributions:", errorMessage(error));
    return null;
  }
}
