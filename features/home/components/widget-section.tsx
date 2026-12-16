import { getSettings } from "@/lib/settings";
import { getGithubUsername } from "@/lib/utils";
import type { PostSummaryType } from "@/types/index.type";
import { getKatibActivity } from "../services/katib.service";
import { GitHubActivityWidget } from "./github-activity-widget";
import { LatestPostsWidget } from "./latest-posts-widget";

export async function WidgetSection({
  latestPosts,
}: {
  latestPosts: PostSummaryType[];
}) {
  const settings = await getSettings();
  const username = getGithubUsername(settings.githubUrl);
  const { commits, languages } = username
    ? await getKatibActivity(username)
    : { commits: [], languages: [] };

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <LatestPostsWidget posts={latestPosts} />
      <GitHubActivityWidget commits={commits} languages={languages} />
    </div>
  );
}
