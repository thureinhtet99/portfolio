"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { ProjectType } from "@/types/index.type";
import { ProjectShowcaseCard } from "./project-showcase-card";

export default function ProjectsView({
  projects,
}: {
  projects: ProjectType[];
}) {
  return (
    <div className="page-shell">
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-6">
          <h1 className="text-4xl font-bold tracking-[-0.02em]">Projects</h1>
          {projects.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <div key={project.id}>
                  <ProjectShowcaseCard project={project} priority={index < 3} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No projects yet" />
          )}
        </div>
      </section>
    </div>
  );
}
