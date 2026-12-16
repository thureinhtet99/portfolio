import { GitHubStars } from "@/components/ui/github-stars";
import { TerminalDots } from "@/components/ui/terminal-dots";
import { parseRepo } from "@/lib/github-repo";
import type { ProjectType } from "@/types/index.type";
import Image from "next/image";
import { ViewTransition } from "react";

/**
 * The terminal-window preview of a project: traffic lights, star count, the
 * repository path, then the image (or the summary when there is none). Shared
 * by the card and the detail page, which morph into each other.
 */
export function ProjectPreview({
  project,
  stargazersCount = 0,
  priority = false,
  sizes,
}: {
  project: ProjectType;
  stargazersCount?: number;
  priority?: boolean;
  sizes: string;
}) {
  const repo = parseRepo(project.githubUrl);

  return (
    <ViewTransition name={`project-image-${project.slug}`}>
      <div className="relative overflow-hidden bg-background">
        <div className="flex items-center justify-between px-3">
          <TerminalDots />
          <GitHubStars stargazersCount={stargazersCount} />
        </div>

        <p className="line-clamp-1 px-3 text-sm text-muted-foreground">
          {repo ? `${repo.owner} / ${repo.repo}` : project.slug}
        </p>

        <div className="relative mt-4 flex aspect-video w-full items-center justify-center overflow-hidden px-3">
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              fill
              priority={priority}
              className="object-cover"
              sizes={sizes}
            />
          ) : (
            project.summary
          )}
        </div>
      </div>
    </ViewTransition>
  );
}
