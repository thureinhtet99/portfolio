import { CustomLoading } from "@/components/shared/custom-loading";
import { getSettings, incrementSiteViews } from "@/lib/settings";
import { ContributionsSection } from "@/features/home/components/contributions-section";
import { HomeView } from "@/features/home/components/home-view";
import { WidgetSection } from "@/features/home/components/widget-section";
import { getResidenceCoordinates } from "@/features/home/services/location.service";
import { parseCoordinates } from "@/lib/coordinates";
import { getPostSummaries } from "@/features/posts/services/post.service";
import { ProjectShowcaseCard } from "@/features/projects/components/project-showcase-card";
import { getProjectsWithStars } from "@/features/projects/services/project.service";
import { WorkExperienceWithRail } from "@/features/timeline/components/work-experience-with-rail";
import { getWorkExperiences } from "@/features/timeline/services/work-experience.service";
import { Suspense } from "react";

export default async function Home() {
  // Increment the siteViews counter on every homepage render. Reading happens
  // separately via `getSiteViews()` so the footer/navbar always see the
  // freshest count (the cached `getSettings()` would otherwise hold a stale
  // value for up to its revalidate window).
  await incrementSiteViews();

  const settings = await getSettings();

  const residence = settings.residence || "Myanmar";
  const available = settings.available === "true";
  const intro = settings.intro || "";
  const resume = settings.resume || null;
  const githubUrl = settings.githubUrl || null;
  const linkedinUrl = settings.linkedinUrl || null;

  // Coordinates set in /admin win; otherwise the residence is looked up.
  const configuredLocation = parseCoordinates(
    settings.residenceLat,
    settings.residenceLng,
  );

  const [featuredProjects, experiences, latestPosts, location] =
    await Promise.all([
      getProjectsWithStars({ featured: true }),
      getWorkExperiences(),
      getPostSummaries(),
      configuredLocation ?? getResidenceCoordinates(residence),
    ]);

  return (
    <HomeView
      residence={residence}
      lat={location.lat}
      lng={location.lng}
      available={available}
      intro={intro}
      resume={resume}
      socialLinks={{ github: githubUrl, linkedin: linkedinUrl }}
      projects={
        featuredProjects.length > 0
          ? featuredProjects.map((project) => (
              <ProjectShowcaseCard
                key={project.id}
                project={project}
                className="w-full sm:max-w-120"
                sizes="(max-width: 640px) 100vw, 480px"
              />
            ))
          : null
      }
      experience={
        experiences.length > 0 ? (
          <WorkExperienceWithRail experiences={experiences} />
        ) : null
      }
      contributionsSection={<ContributionsSection />}
    >
      <Suspense
        fallback={
          <div className="flex min-h-50 items-center justify-center">
            <CustomLoading />
          </div>
        }
      >
        <WidgetSection latestPosts={latestPosts.slice(0, 4)} />
      </Suspense>
    </HomeView>
  );
}
