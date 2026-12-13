import { UserRound } from "lucide-react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";

export function AboutView({
  aboutMe,
  profileImage,
}: {
  aboutMe: string;
  /** Set in /admin → Settings; null shows a placeholder. */
  profileImage: string | null;
}) {
  return (
    <div className="page-shell">
      {/* About */}
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl space-y-6">
          <h1 className="text-4xl font-bold tracking-[-0.02em]">About me</h1>

          <div className="flex flex-col gap-8 md:flex-row">
            {/* Portrait */}
            <div className="relative h-64 w-full overflow-hidden rounded-sm md:h-100 md:w-80 shrink-0 self-start">
              {profileImage ? (
                <Image
                  src={profileImage}
                  alt="Thu Rein Htet"
                  fill
                  sizes="(max-width: 768px) 336px, 320px"
                  className="object-cover"
                  priority
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex size-full items-center justify-center border border-muted-foreground/20 bg-muted-foreground/5 text-muted-foreground/50"
                >
                  <UserRound className="size-16" strokeWidth={1.25} />
                </div>
              )}
            </div>

            {/* Bio */}
            <div className="flex-1 text-base leading-relaxed">
              {aboutMe && (
                <div className="prose prose-base prose-invert text-muted-foreground">
                  <ReactMarkdown>{aboutMe}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Techs */}
      {/* <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <h2 className=" text-4xl font-bold text-foreground tracking-[-0.02em]">
            Techs
          </h2>

          <div className="flex">tech stacks</div>
        </div>
      </section> */}
    </div>
  );
}
