import { Markdown } from "@/components/shared/markdown";
import { PageContainer } from "@/components/shared/page-container";
import { ProjectCredentialsPanel } from "@/components/shared/project-credentials-panel";
import { ProjectLinks } from "@/components/shared/project-links";
import { TagList } from "@/components/shared/tag-list";
import { formatMonth } from "@/lib/format";
import type { GitHubContributor, ProjectType } from "@/types/index.type";
import { ViewTransition } from "react";
import { ContributorsSection } from "./contributors-section";
import { ProjectPreview } from "./project-preview";

export function ProjectDetailView({
  project,
  stargazersCount = 0,
  contributors,
}: {
  project: ProjectType;
  stargazersCount?: number;
  contributors: GitHubContributor[];
}) {
  return (
    <PageContainer size="3xl" compact>
      <div className="overflow-hidden rounded-md border border-muted-foreground/20">
        <ProjectPreview
          project={project}
          stargazersCount={stargazersCount}
          priority
          sizes="(max-width: 768px) 100vw, 768px"
        />
      </div>

      <div className="space-y-6">
        <ViewTransition
          name={`project-title-${project.slug}`}
          share="text-morph"
        >
          <h1 className="text-center text-3xl font-bold tracking-[-0.02em] sm:text-left sm:text-4xl">
            {project.title}
          </h1>
        </ViewTransition>

        <div className="flex items-center justify-center gap-6 sm:justify-start">
          {project.startDate && (
            <span className="text-sm">{formatMonth(project.startDate)}</span>
          )}
          <ProjectLinks project={project} />
        </div>

        {project.technologies?.length ? (
          <ViewTransition
            name={`project-tags-${project.slug}`}
            share="text-morph"
          >
            <TagList
              tags={project.technologies}
              className="justify-center sm:justify-start"
            />
          </ViewTransition>
        ) : null}

        {project.demoCredentials?.length ? (
          <section aria-label="Demo access" className="space-y-2">
            <p className="text-sm">Demo access</p>
            <ProjectCredentialsPanel credentials={project.demoCredentials} />
          </section>
        ) : null}

        <ContributorsSection
          contributors={contributors}
          manualCollaborators={project.collaborators ?? []}
        />

        <hr className="my-10 border-muted-foreground/20" />

        {project.description && (
          <ViewTransition
            name={`project-description-${project.slug}`}
            share="text-morph"
          >
            <Markdown size="lg">{project.description}</Markdown>
          </ViewTransition>
        )}
      </div>
    </PageContainer>
  );
}
