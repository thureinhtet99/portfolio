import { cn } from "@/lib/utils";
import { ExternalLink } from "./external-link";
import type { ProjectType } from "@/types/index.type";
import { ExternalLink as ExternalLinkIcon } from "lucide-react";
import { FaGithub } from "react-icons/fa";

const linkClass =
  "inline-flex items-center text-muted-foreground transition-colors hover:text-primary";

/** Icon links to a project's source and live demo; renders nothing for missing URLs. */
export function ProjectLinks({
  project,
  size = "md",
}: {
  project: Pick<ProjectType, "title" | "githubUrl" | "liveUrl">;
  size?: "sm" | "md";
}) {
  const icon = cn(size === "sm" ? "size-4" : "size-5");

  return (
    <>
      {project.githubUrl && (
        <ExternalLink
          href={project.githubUrl}
          aria-label={`View ${project.title} source on GitHub`}
          className={linkClass}
        >
          <FaGithub className={icon} aria-hidden="true" />
        </ExternalLink>
      )}
      {project.liveUrl && (
        <ExternalLink
          href={project.liveUrl}
          aria-label={`Open ${project.title} live demo`}
          className={linkClass}
        >
          <ExternalLinkIcon className={icon} aria-hidden="true" />
        </ExternalLink>
      )}
    </>
  );
}
