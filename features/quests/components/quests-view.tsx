import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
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
    <PageContainer size="5xl">
      <PageHeader
        title="Quests"
        description="Skills & milestones outside work."
      />

      {years.length === 0 ? (
        <EmptyState message="No quests yet." />
      ) : (
        <div>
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
                    {i > 0 && <TrailConnector from={stop.fromX} to={stop.x} />}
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
    </PageContainer>
  );
}
