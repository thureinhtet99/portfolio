import { Markdown } from "@/components/shared/markdown";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { UserRound } from "lucide-react";
import Image from "next/image";

export function AboutView({
  aboutMe,
  profileImage,
}: {
  aboutMe: string;
  /** Set in /admin → Settings; null shows a placeholder. */
  profileImage: string | null;
}) {
  return (
    <PageContainer size="4xl">
      <PageHeader title="About me" />

      <div className="flex flex-col gap-8 md:flex-row">
        <div className="relative h-64 w-full shrink-0 self-start overflow-hidden rounded-sm md:h-100 md:w-80">
          {profileImage ? (
            <Image
              src={profileImage}
              alt="Thu Rein Htet"
              fill
              sizes="(max-width: 768px) 100vw, 320px"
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

        {aboutMe && (
          <Markdown className="flex-1 leading-relaxed">{aboutMe}</Markdown>
        )}
      </div>
    </PageContainer>
  );
}
