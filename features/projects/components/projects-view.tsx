import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import type { ProjectType } from "@/types/index.type";
import { ProjectShowcaseCard } from "./project-showcase-card";

export function ProjectsView({ projects }: { projects: ProjectType[] }) {
  return (
    <PageContainer size="7xl">
      <PageHeader title="Projects" />
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectShowcaseCard
              key={project.id}
              project={project}
              priority={index < 3}
            />
          ))}
        </div>
      ) : (
        <EmptyState message="No projects yet." />
      )}
    </PageContainer>
  );
}
