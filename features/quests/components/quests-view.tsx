import { cn } from "@/lib/utils";
import type { QuestType } from "@/types/index.type";
import { type DatedQuest, groupDoneByYear } from "../utils";
import { QuestEntry } from "./quest-entry";
import type { TrailX } from "./trail";
import { TrailConnector } from "./trail-connector";

type Stop = {
  quest: DatedQuest;
  side: "left" | "right";
  x: TrailX;
  /** Where the trail comes from: the previous stop, or the trailhead. */
  fromX: TrailX;
};

/**
 * The trail alternates sides across the whole list, not per year, so it
 * never jumps: each stop's connector starts where the last one ended.
 */
function layOutTrail(quests: QuestType[]) {
  let index = 0;
  let fromX: TrailX = 50;

  const years = groupDoneByYear(quests).map(({ year, quests: inYear }) => ({
    year,
    stops: inYear.map((quest): Stop => {
      const side = index % 2 === 0 ? "left" : "right";
      const x: TrailX = side === "left" ? 25 : 75;
      const stop = { quest, side, x, fromX } as const;
      index += 1;
      fromX = x;
      return stop;
    }),
  }));

  return { years, endX: fromX, latestId: years[0]?.stops[0]?.quest.id };
}

export function QuestsView({ quests }: { quests: QuestType[] }) {
  const { years, endX, latestId } = layOutTrail(quests);

  return (
    <div className="page-shell">
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <header className="space-y-2 md:text-center">
            <h1 className="text-4xl font-bold tracking-[-0.02em] sm:text-5xl">
              Quests
            </h1>
            <p className="text-muted-foreground">
              Skills & milestones outside work.
            </p>
          </header>

          {years.length === 0 ? (
            <p className="mt-10 rounded-md border border-muted-foreground/20 p-4 text-sm text-muted-foreground md:mx-auto md:max-w-md md:text-center">
              No quests yet.
            </p>
          ) : (
            <div className="mt-6">
              {years.map(({ year, stops }) => (
                <section key={year} aria-labelledby={`quests-${year}`}>
                  <TrailConnector
                    from={stops[0].fromX}
                    to={stops[0].x}
                    year={year}
                    yearId={`quests-${year}`}
                  />
                  <ol>
                    {stops.map((stop, i) => (
                      <li key={stop.quest.id}>
                        {i > 0 && (
                          <TrailConnector from={stop.fromX} to={stop.x} />
                        )}
                        <QuestEntry
                          quest={stop.quest}
                          side={stop.side}
                          isLatest={stop.quest.id === latestId}
                        />
                      </li>
                    ))}
                  </ol>
                </section>
              ))}

              {/* Trail's end: back to the centre, then a single open dot. */}
              <TrailConnector from={endX} to={50} />
              <div aria-hidden="true" className="relative h-3">
                <span
                  className={cn(
                    "absolute top-0 left-3 size-3 -translate-x-1/2 rounded-full border-2 border-muted-foreground/50",
                    "md:left-1/2",
                  )}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
