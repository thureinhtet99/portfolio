import { cn } from "@/lib/utils";
import { videoPosterUrl } from "@/lib/video-upload";
import { MapPin } from "lucide-react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import { type DatedQuest, formatQuestMonth, questMonthParts } from "../utils";
import { TRAIL_LINE } from "./trail";

type Props = {
  quest: DatedQuest;
  /** Column of the stop (photo) from md up; the story takes the other one. */
  side: "left" | "right";
  /** The newest quest: its marker is the one accent on the trail. */
  isLatest: boolean;
};

/**
 * One stop on the trail. From md up the photo sits on `side` with the trail
 * running through it, and the story sits opposite. Below md it is one column
 * beside a trail down the left edge.
 */
export function QuestEntry({ quest, side, isLatest }: Props) {
  const marker = cn(
    "size-3 rounded-full ring-4 ring-background",
    isLatest ? "bg-primary" : "bg-muted-foreground/60",
  );

  return (
    <article className="relative grid gap-4 pl-10 md:grid-cols-2 md:gap-0 md:pl-0">
      {/* Trail and marker below md. */}
      <span
        aria-hidden="true"
        className={cn(
          TRAIL_LINE,
          "absolute inset-y-0 left-3 -translate-x-1/2 md:hidden",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          marker,
          "absolute top-1 left-3 -translate-x-1/2 md:hidden",
        )}
      />

      {/* The stop. Columns carry padding, not a grid gap, so their centres
          sit at 25% / 75%, where the connectors meet them. */}
      <div
        className={cn(
          "relative flex flex-col md:px-8",
          side === "right" && "md:order-2",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            marker,
            "absolute -top-1.5 left-1/2 z-10 hidden -translate-x-1/2 md:block",
          )}
        />
        <QuestStop quest={quest} />
        <span
          aria-hidden="true"
          className={cn(TRAIL_LINE, "mx-auto hidden min-h-6 flex-1 md:block")}
        />
      </div>

      <div className="space-y-3 md:px-8 md:pt-1">
        <h3 className="text-lg font-semibold text-white sm:text-xl">
          {quest.title}
        </h3>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <time dateTime={quest.date} className="tabular-nums">
            {formatQuestMonth(quest.date)}
          </time>
          {quest.location && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                {quest.location}
              </span>
            </>
          )}
        </p>

        {quest.description && (
          <div className="prose prose-sm prose-invert max-w-none text-muted-foreground sm:prose-base">
            <ReactMarkdown>{quest.description}</ReactMarkdown>
          </div>
        )}
      </div>
    </article>
  );
}

/** The video or photo, or (from md up) a dashed placeholder showing the month. */
function QuestStop({ quest }: { quest: DatedQuest }) {
  if (quest.video) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-muted-foreground/20 bg-black">
        {/* preload="none" + a poster: no video bytes load until play. */}
        <video
          src={quest.video}
          poster={videoPosterUrl(quest.video)}
          controls
          playsInline
          preload="none"
          aria-label={quest.title}
          className="size-full object-cover"
        />
      </div>
    );
  }

  if (quest.image) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-muted-foreground/20">
        <Image
          src={quest.image}
          alt={quest.title}
          fill
          sizes="(max-width: 768px) 100vw, 480px"
          className="object-cover"
        />
      </div>
    );
  }

  const { month, year } = questMonthParts(quest.date);
  // Below md the date is already in the text, so an empty box adds nothing.
  return (
    <div
      aria-hidden="true"
      className="hidden aspect-[4/3] flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-muted-foreground/25 md:flex"
    >
      <span className="text-5xl font-bold tracking-[-0.02em] text-foreground/80 uppercase">
        {month}
      </span>
      <span className="text-sm tabular-nums text-muted-foreground">{year}</span>
    </div>
  );
}
