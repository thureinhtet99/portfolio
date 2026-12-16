import { ProjectsView } from "@/features/projects/components/projects-view";
import { getProjectsWithStars } from "@/features/projects/services/project.service";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects by Thu Rein Htet: web, mobile and software applications.",
};

export default async function ProjectsPage() {
  return <ProjectsView projects={await getProjectsWithStars()} />;
}
