import { ExternalLink } from "@/components/shared/external-link";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import type { GitHubContributor } from "@/types/index.type";

const GITHUB_PREFIX = "https://github.com/";

/** GitHub contributors (fetched on the server) followed by the manually added collaborators. */
export function ContributorsSection({
  contributors,
  manualCollaborators,
}: {
  contributors: GitHubContributor[];
  manualCollaborators: string[];
}) {
  const total = contributors.length + manualCollaborators.length;
  if (total === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
      <span className="text-sm">Contributor{total > 1 ? "s" : ""}:</span>

      <AvatarGroup>
        {contributors.map((contributor) => (
          <ExternalLink
            key={contributor.login}
            href={contributor.html_url}
            title={`${contributor.login} (${contributor.contributions} contributions)`}
          >
            <Avatar className="hover:border hover:border-primary">
              <AvatarImage
                src={contributor.avatar_url}
                alt={contributor.login}
              />
              <AvatarFallback>
                {contributor.login[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </ExternalLink>
        ))}
        {manualCollaborators.map((url) => {
          const username = url.replace(GITHUB_PREFIX, "");
          return (
            <ExternalLink key={url} href={url} title={username}>
              <Avatar className="hover:border hover:border-primary">
                <AvatarImage
                  src={`${GITHUB_PREFIX}${username}.png`}
                  alt={username}
                />
                <AvatarFallback>{username[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
            </ExternalLink>
          );
        })}
      </AvatarGroup>
    </div>
  );
}
