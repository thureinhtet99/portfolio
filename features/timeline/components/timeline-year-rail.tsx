"use client";

import { cn } from "@/lib/utils";

export type YearMarker = {
  year: string;
  /** Distance from the top of the entries column to the position that starts in this year. */
  top: number;
  /** Index of the experience entry the marker scrolls to. */
  entryIdx: number;
};

type Props = {
  markers: YearMarker[];
  totalHeight: number;
  onYearClick: (entryIdx: number) => void;
};

// Marker rows are as tall as a position title (28px at `sm` and up), so the
// dot sits on the title's centre line.
const MARKER_HALF_HEIGHT = 14;

// Desktop only. It is hidden with CSS rather than a JS media query, so the
// server-rendered HTML never flashes the rail on a phone.
export function TimelineYearRail({ markers, totalHeight, onYearClick }: Props) {
  if (markers.length === 0) return null;

  const first = markers[0];
  const last = markers[markers.length - 1];

  return (
    <div
      className="relative mr-4 hidden w-24 shrink-0 md:block"
      style={{ height: totalHeight || undefined }}
    >
      {/* Connecting line, from the first dot to the last */}
      <div
        aria-hidden="true"
        className="absolute right-2 w-px bg-muted-foreground/40"
        style={{
          top: first.top + MARKER_HALF_HEIGHT,
          height: last.top - first.top,
        }}
      />

      {markers.map(({ year, top, entryIdx }) => (
        <button
          key={year}
          type="button"
          onClick={() => onYearClick(entryIdx)}
          aria-label={`Jump to ${year}`}
          className={cn(
            "group/year absolute right-0 flex h-7 cursor-pointer items-center pr-6",
            "text-muted-foreground/60 transition-colors hover:text-primary",
            "focus-visible:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          )}
          style={{ top }}
        >
          <span className="text-2xl leading-none tabular-nums">{year}</span>
          <span
            aria-hidden="true"
            className="absolute top-1/2 right-[3.5px] size-2.5 -translate-y-1/2 rounded-full border border-muted-foreground/60 bg-background transition-colors group-hover/year:border-primary group-hover/year:bg-primary group-focus-visible/year:border-primary group-focus-visible/year:bg-primary"
          />
        </button>
      ))}
    </div>
  );
}
