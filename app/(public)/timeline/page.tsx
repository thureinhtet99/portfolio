import { TimelineView } from "@/features/timeline/components/timeline-view";
import { getTimelines } from "@/features/timeline/services/timeline.service";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Timeline",
  description: "Notable moments in Thu Rein Htet's journey.",
};

export default async function TimelinePage() {
  return <TimelineView timelines={await getTimelines()} />;
}
