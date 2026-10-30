"use client";

import {
  ExperienceItem,
  ExperienceItemType,
} from "@/components/ui/work-experience";
import { useCallback, useEffect, useRef, useState } from "react";
import { TimelineYearRail, type YearMarker } from "./timeline-year-rail";

function entryYears(experience: ExperienceItemType): string {
  const years = experience.positions
    .map((p) => p.employmentPeriod.start.match(/\d{4}/)?.[0])
    .filter((y): y is string => !!y);
  return Array.from(new Set(years)).sort().reverse().join(" · ");
}

const sameMarkers = (a: YearMarker[], b: YearMarker[]) =>
  a.length === b.length &&
  a.every(
    (m, i) =>
      m.year === b[i].year &&
      m.top === b[i].top &&
      m.entryIdx === b[i].entryIdx,
  );

export function WorkExperienceWithRail({
  experiences,
}: {
  experiences: ExperienceItemType[];
}) {
  const columnRef = useRef<HTMLDivElement>(null);
  const [markers, setMarkers] = useState<YearMarker[]>([]);
  const [totalHeight, setTotalHeight] = useState(0);

  // Read where each year really starts in the DOM, so the rail follows
  // collapsed/expanded positions instead of guessing from entry heights.
  const measure = useCallback(() => {
    const column = columnRef.current;
    if (!column) return;

    const columnTop = column.getBoundingClientRect().top;
    const next: YearMarker[] = [];

    column
      .querySelectorAll<HTMLElement>("[data-experience-entry]")
      .forEach((entry, entryIdx) => {
        entry
          .querySelectorAll<HTMLElement>("[data-position-year]")
          .forEach((position) => {
            const year = position.dataset.positionYear;
            if (!year || next.some((m) => m.year === year)) return;
            next.push({
              year,
              top: Math.round(position.getBoundingClientRect().top - columnTop),
              entryIdx,
            });
          });
      });

    setMarkers((current) => (sameMarkers(current, next) ? current : next));
    setTotalHeight(column.offsetHeight);
  }, []);

  useEffect(() => {
    const column = columnRef.current;
    if (!column) return;

    measure();

    // Expanding/collapsing a position or loading a font changes the layout.
    const observer = new ResizeObserver(measure);
    observer.observe(column);
    column
      .querySelectorAll("[data-experience-entry]")
      .forEach((entry) => observer.observe(entry));

    return () => observer.disconnect();
  }, [measure, experiences]);

  const handleYearClick = useCallback((entryIdx: number) => {
    const entries = columnRef.current?.querySelectorAll<HTMLElement>(
      "[data-experience-entry]",
    );
    entries?.[entryIdx]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, []);

  return (
    <div className="flex flex-col md:flex-row">
      <TimelineYearRail
        markers={markers}
        totalHeight={totalHeight}
        onYearClick={handleYearClick}
      />
      <div ref={columnRef} className="min-w-0 flex-1 text-muted-foreground">
        {experiences.map((experience) => (
          // The gap is padding, not margin, so it is part of the measured
          // height of the entry.
          <div
            key={experience.id}
            data-experience-entry
            className="space-y-3 pb-10 last:pb-0 md:space-y-0 md:pb-12"
          >
            <p
              aria-hidden="true"
              className="flex items-center gap-3 text-xs tracking-wider tabular-nums text-muted-foreground/70 md:hidden"
            >
              {entryYears(experience)}
              <span className="h-px flex-1 bg-border" />
            </p>
            <ExperienceItem experience={experience} />
          </div>
        ))}
      </div>
    </div>
  );
}
