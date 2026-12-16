import { ProjectDetailView } from "@/features/projects/components/project-detail-view";
import {
  getProjectBySlug,
  getProjectSlugs,
} from "@/features/projects/services/project.service";
import { getRepoContributors, getRepoStars } from "@/lib/github";
import { parseRepo } from "@/lib/github-repo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjectSlugs()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.title,
    description: project.summary || project.title,
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const repo = parseRepo(project.githubUrl);
  const [stargazersCount, contributors] = await Promise.all([
    getRepoStars(project.githubUrl),
    repo ? getRepoContributors(repo.owner, repo.repo) : null,
  ]);

  return (
    <ProjectDetailView
      project={project}
      stargazersCount={stargazersCount}
      contributors={contributors?.ok ? contributors.contributors : []}
    />
  );
}
