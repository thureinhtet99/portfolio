import { EmptyState } from "@/components/shared/empty-state";
import { ExternalLink } from "@/components/shared/external-link";
import { Markdown } from "@/components/shared/markdown";
import { WidgetCard } from "@/components/shared/widget-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Mail, MapPin, MoveRight, Quote } from "lucide-react";
import Link from "next/link";
import { Fragment, type ComponentType, type ReactNode } from "react";
import { FaFile, FaGithub, FaLinkedin } from "react-icons/fa";
import { LuMessageCircleMore } from "react-icons/lu";
import { LocationMapClient } from "./location-map-client";
import { PronounceButton } from "./pronounce-button";

type Props = {
  residence: string;
  lat: number;
  lng: number;
  available: boolean;
  intro: string;
  resume: string | null;
  socialLinks: {
    github: string | null;
    linkedin: string | null;
  };
  /** Featured project cards, or null when there are none. */
  projects: ReactNode | null;
  /** Work experience timeline, or null when there are none. */
  experience: ReactNode | null;
  children: ReactNode;
  contributionsSection: ReactNode;
};

export function HomeView({
  residence,
  lat,
  lng,
  available,
  intro,
  resume,
  socialLinks,
  projects,
  experience,
  children,
  contributionsSection,
}: Props) {
  const socialItems = [
    socialLinks.github && {
      href: socialLinks.github,
      label: "GitHub",
      icon: FaGithub,
    },
    socialLinks.linkedin && {
      href: socialLinks.linkedin,
      label: "LinkedIn",
      icon: FaLinkedin,
    },
    resume && { href: "/api/resume", label: "Resume", icon: FaFile },
  ].filter((item) => typeof item === "object" && item !== null);

  return (
    <div className="page-shell">
      {/* Hero Section */}
      <section id="hero-section" className="px-6 py-20 sm:py-60">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="space-y-4">
            <span className="text-sm text-muted-foreground sm:text-base">
              Good to see you!
            </span>
            <h1 className="group flex items-center gap-4 text-4xl font-bold text-muted-foreground sm:text-5xl md:text-6xl">
              <span>
                I&apos;m <span className="text-primary">Thu Rein Htet</span>
              </span>

              <PronounceButton
                src="/audio/pronounce.mp3"
                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
              />
            </h1>

            {intro && (
              <Markdown
                size="lg"
                className="text-base leading-relaxed sm:text-lg [&_a]:text-white"
              >
                {intro}
              </Markdown>
            )}
          </div>

          {/* Social Links Row */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {socialItems.map((item, idx) => (
              <Fragment key={item.label}>
                {idx > 0 && <Divider />}
                <SocialLink {...item} />
              </Fragment>
            ))}
            {socialItems.length > 0 && <Divider className="hidden sm:inline" />}
            <span
              aria-label={
                available
                  ? "Available for work — currently accepting new projects"
                  : "Not available for work"
              }
              className={cn(
                "flex items-center gap-1.5",
                available ? "text-primary" : "text-muted-foreground",
              )}
            >
              <div
                className={cn(
                  "relative size-2 rounded-full",
                  available ? "bg-primary" : "bg-muted-foreground/40",
                )}
              >
                {available && (
                  <span
                    className="relative flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <span className="absolute inline-flex size-3 animate-ping rounded-full bg-sky-500 opacity-50" />
                    <span className="relative inline-flex size-2 rounded-full bg-sky-500" />
                  </span>
                )}
              </div>
              {available ? "Available for work" : "Not available"}
            </span>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section id="projects-section" className="px-6 py-16 sm:pt-40">
        <div className="mx-auto max-w-5xl space-y-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="section-heading">Featured Projects</h2>

            {projects && (
              <Link
                href="/projects"
                transitionTypes={["nav-forward"]}
                className="group inline-flex w-fit items-center gap-1.5"
              >
                <span className="text-sm transition-colors group-hover:bg-primary group-hover:text-background sm:text-lg">
                  View all
                </span>
                <MoveRight className="h-4 w-4 transition-colors group-hover:text-primary" />
              </Link>
            )}
          </div>

          {projects ? (
            <div className="flex flex-col gap-6 sm:flex-row sm:flex-wrap sm:justify-center">
              {projects}
            </div>
          ) : (
            <EmptyState variant="compact" message="No featured projects yet." />
          )}
        </div>
      </section>

      {/* Experiences */}
      <section id="experience-section" className="px-6 py-16 sm:pt-20">
        <div className="mx-auto max-w-5xl space-y-10">
          <h2 className="section-heading">Experiences</h2>
          {experience ?? (
            <EmptyState variant="compact" message="No experiences yet." />
          )}
        </div>
      </section>

      {/* Contribution */}
      <section
        id="contributions-section"
        className="px-6 py-16 overflow-x-hidden"
      >
        <div className="mx-auto max-w-5xl">
          <h2 className="section-heading">Contributions</h2>
          <div className="overflow-x-auto w-full max-w-full">
            {contributionsSection}
          </div>
        </div>
      </section>

      {/* Widgets */}
      <section id="widgets-section" className="px-6 py-16 sm:pt-20">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
            <WidgetCard
              icon={MapPin}
              title="Currently Based In"
              aside={<p className="text-sm capitalize">{residence}</p>}
              className="sm:col-span-4 lg:col-span-2"
            >
              <LocationMapClient
                fallbackLat={lat}
                fallbackLng={lng}
                label={residence}
              />
            </WidgetCard>

            <WidgetCard
              icon={LuMessageCircleMore}
              title="Leave a message"
              className="flex flex-col justify-between sm:col-span-4 md:col-span-2 lg:col-span-1"
            >
              <p className="text-sm">
                Always open to great projects and good conversations.
              </p>
              <Button
                asChild
                size="sm"
                className="mt-4 w-full self-end sm:w-1/2"
              >
                <Link href="/contact">
                  <Mail className="size-4" />
                  Send me
                </Link>
              </Button>
            </WidgetCard>

            <blockquote className="relative flex w-full flex-col justify-between gap-4 rounded-md border border-muted-foreground/20 p-4 sm:col-span-4 sm:p-5 md:col-span-2 lg:col-span-1">
              <Quote
                aria-hidden="true"
                className="absolute -top-3 -left-2 size-6 fill-muted-foreground/20 text-muted-foreground/60"
              />
              <p className="text-sm leading-relaxed italic">
                All that we are is the result of what we have thought.
              </p>
              <cite className="self-end text-sm not-italic">— Buddha</cite>
            </blockquote>
          </div>

          {/* GitHub Activity + Latest Posts */}
          {children}
        </div>
      </section>
    </div>
  );
}

function Divider({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("text-muted-foreground/30", className)}
    >
      |
    </span>
  );
}

function SocialLink({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <ExternalLink href={href} className="group flex items-center gap-1.5">
      <Icon className="size-4 group-hover:text-primary" />
      <span className="transition-colors group-hover:bg-primary group-hover:text-background">
        {label}
      </span>
    </ExternalLink>
  );
}
