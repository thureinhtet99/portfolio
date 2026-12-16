import { TagList } from "@/components/shared/tag-list";
import { cn } from "@/lib/utils";
import type { ProjectType } from "@/types/index.type";
import Link from "next/link";
import { ViewTransition } from "react";
import { ProjectPreview } from "./project-preview";

export function ProjectShowcaseCard({
  project,
  className,
  techLimit = 3,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw",
}: {
  project: ProjectType;
  className?: string;
  techLimit?: number;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      transitionTypes={["nav-forward"]}
      className={cn(
        "group block overflow-hidden rounded-md border border-muted-foreground/20 transition-colors hover:border-muted-foreground",
        className,
      )}
    >
      <ProjectPreview
        project={project}
        stargazersCount={project.stargazersCount}
        priority={priority}
        sizes={sizes}
      />

      <div className="space-y-3 p-4">
        <ViewTransition
          name={`project-title-${project.slug}`}
          share="text-morph"
        >
          <h3 className="inline-block text-base font-semibold text-muted-foreground">
            {project.title}
          </h3>
        </ViewTransition>

        {project.description && (
          <ViewTransition
            name={`project-description-${project.slug}`}
            share="text-morph"
          >
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {project.description}
            </p>
          </ViewTransition>
        )}

        {project.technologies?.length ? (
          <ViewTransition
            name={`project-tags-${project.slug}`}
            share="text-morph"
          >
            <TagList tags={project.technologies} limit={techLimit} />
          </ViewTransition>
        ) : null}
      </div>
    </Link>
  );
}
