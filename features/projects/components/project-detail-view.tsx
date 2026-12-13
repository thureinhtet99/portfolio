import { Badge } from "@/components/ui/badge";
import { GitHubStars } from "@/components/ui/github-stars";
import { TerminalDots } from "@/components/ui/terminal-dots";
import { ProjectType } from "@/types/index.type";
import { format } from "date-fns";
import { ExternalLink, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { FaGithub } from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import { ContributorsSection } from "./contributors-section";

export function ProjectDetailView({
  project,
  stargazersCount = 0,
}: {
  project: ProjectType;
  stargazersCount?: number;
}) {
  const technologies = Array.isArray(project.technologies)
    ? project.technologies
    : [];
  const manualCollaborators = Array.isArray(project.collaborators)
    ? project.collaborators
    : [];

  const githubParts = project.githubUrl?.split("/").slice(-2) || [];
  const org = githubParts[0] || "owner";
  const repo =
    githubParts[1] || project.title.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="page-shell">
      <section className="px-6 py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          <ViewTransition name={`project-image-${project.slug}`}>
            <div className="rounded-md border border-muted-foreground/20 overflow-hidden ">
              {/* Terminal preview area */}
              <div className="relative overflow-hidden bg-background">
                {/* Terminal header */}
                <div className="flex items-center px-3 justify-between">
                  <TerminalDots />
                  <div className="flex items-center gap-1 text-muted-foreground text-sm">
                    <GitHubStars stargazersCount={stargazersCount} />
                  </div>
                </div>

                {/* Terminal content */}
                <p className="text-sm text-muted-foreground line-clamp-1 px-3">
                  {org} / {repo}
                </p>

                {/* Image or summary */}
                <div className="pt-4">
                  {project.image ? (
                    <div className="relative w-full aspect-video overflow-hidden">
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        priority
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  ) : (
                    <div className="w-full aspect-video flex items-center justify-center px-3">
                      {project.summary}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </ViewTransition>

          {/* Project Info */}
          <div className="space-y-6">
            <ViewTransition
              name={`project-title-${project.slug}`}
              share="text-morph"
            >
              <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] flex items-center justify-center sm:justify-start">
                {project.title}
              </h1>
            </ViewTransition>
            {/* Links */}
            <div className="flex items-center justify-center sm:justify-start gap-6">
              {project.startDate && (
                <span className="flex items-center text-sm gap-1">
                  {format(new Date(project.startDate), "MMM yyyy")}
                </span>
              )}
              {project.githubUrl && (
                <Link
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.title} source on GitHub`}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  <FaGithub className="h-5 w-5" aria-hidden="true" />
                </Link>
              )}
              {project.liveUrl && (
                <Link
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} live demo`}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  <ExternalLink className="h-5 w-5" aria-hidden="true" />
                </Link>
              )}
            </div>

            {/* Tags */}
            {technologies.length > 0 && (
              <ViewTransition
                name={`project-tags-${project.slug}`}
                share="text-morph"
              >
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                  <Tag className="h-4 w-4" />

                  {technologies.map((tech) => (
                    <Badge key={tech} variant="outline">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </ViewTransition>
            )}

            {/* Collaborators */}
            <ContributorsSection
              org={org}
              repo={repo}
              manualCollaborators={manualCollaborators}
            />

            <hr className="border-muted-foreground/20 my-10" />

            {/* Description */}
            {project.description && (
              <ViewTransition
                name={`project-description-${project.slug}`}
                share="text-morph"
              >
                <div className="prose prose-base prose-invert sm:prose-lg">
                  <ReactMarkdown>{project.description}</ReactMarkdown>
                </div>
              </ViewTransition>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
