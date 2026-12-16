import { EmptyState } from "@/components/shared/empty-state";
import { ExternalLink } from "@/components/shared/external-link";
import { WidgetCard } from "@/components/shared/widget-card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BsActivity } from "react-icons/bs";
import type { KatibCommit, KatibLanguage } from "../services/katib.service";

type Props = {
  commits: KatibCommit[];
  languages: KatibLanguage[];
};

export function GitHubActivityWidget({ commits, languages }: Props) {
  if (commits.length === 0 && languages.length === 0) {
    return (
      <WidgetCard icon={BsActivity} title="Recent commits">
        <EmptyState variant="compact" message="Activity unavailable" />
      </WidgetCard>
    );
  }

  const totalSize = languages.reduce((sum, l) => sum + l.size, 0);

  return (
    <WidgetCard icon={BsActivity} title="Recent commits">
      {commits.length > 0 && (
        <ul className="mb-4 space-y-2">
          {commits.slice(0, 3).map((commit) => (
            <li
              key={commit.oid}
              className="flex items-start justify-between gap-2 text-sm"
            >
              <ExternalLink
                href={commit.commitUrl}
                className="truncate transition-colors hover:text-primary"
              >
                <span className="text-white">
                  {commit.repo.split("/").pop()}
                </span>
                : {commit.messageHeadline}
              </ExternalLink>
              <span className="flex shrink-0 items-center gap-2">
                {commit.additions > 0 && (
                  <span className="text-green-400">+{commit.additions}</span>
                )}
                {commit.deletions > 0 && (
                  <span className="text-red-400">-{commit.deletions}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {languages.length > 0 && (
        <div className="flex h-2 w-full overflow-hidden rounded-md border border-muted-foreground/20">
          {languages.map((lang) => {
            const percent = totalSize > 0 ? (lang.size / totalSize) * 100 : 0;
            return (
              <Tooltip key={lang.name}>
                <TooltipTrigger asChild>
                  <div
                    className="h-full"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: lang.color,
                    }}
                    aria-label={`${lang.name}: ${Math.round(percent)}%`}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  {lang.name} · {Math.round(percent)}%
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      )}
    </WidgetCard>
  );
}
