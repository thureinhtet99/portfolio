import { getSettings } from "@/lib/settings";
import { PostSummaryType } from "@/types/index.type";
import { getGithubUsername } from "@/lib/utils";
import { unstable_cache } from "next/cache";
import {
  GitHubActivityWidget,
  KatibCommitItem,
  KatibLanguage,
} from "./github-activity-widget";
import { LatestPostsWidget } from "./latest-posts-widget";

const KATIB_BASE = "https://katib.jasoncameron.dev";

function getKatibHeaders() {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const getKatibCommits = unstable_cache(
  async (
    username: string,
    limit = 5,
  ): Promise<{ commits: KatibCommitItem[]; languages: KatibLanguage[] }> => {
    try {
      const res = await fetch(
        `${KATIB_BASE}/v2/commits/latest?username=${username}&limit=${limit}`,
        {
          headers: getKatibHeaders(),
        },
      );
      if (!res.ok) return { commits: [], languages: [] };
      const data = await res.json();
      return {
        commits: data.commits ?? [],
        languages: data.languages ?? [],
      };
    } catch {
      return { commits: [], languages: [] };
    }
  },
  ["katib-commits"],
  { revalidate: 900 },
);

export async function WidgetSection({
  latestPosts,
}: {
  latestPosts: PostSummaryType[];
}) {
  const settings = await getSettings();
  const username = getGithubUsername(settings.githubUrl);

  const katibCommits = username
    ? await getKatibCommits(username, 5)
    : { commits: [], languages: [] };

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <LatestPostsWidget posts={latestPosts} />
      <GitHubActivityWidget
        commits={katibCommits.commits}
        languages={katibCommits.languages}
      />
    </div>
  );
}
