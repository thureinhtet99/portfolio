import type { QuestType } from "@/types/index.type";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "2025-03" → { month: "Mar", year: "2025" }. */
export function questMonthParts(date: string): { month: string; year: string } {
  const [year = "", month] = date.split("-");
  return { month: MONTHS[Number(month) - 1] ?? "", year };
}

/** "2025-03" → "Mar 2025". */
export function formatQuestMonth(date: string): string {
  const { month, year } = questMonthParts(date);
  return `${month} ${year}`.trim();
}

/** A quest that happened, so it has a month. */
export type DatedQuest = QuestType & { date: string };

export type QuestYear = { year: string; quests: DatedQuest[] };

/** Done quests, newest first, grouped by year. Same month keeps admin order. */
export function groupDoneByYear(quests: QuestType[]): QuestYear[] {
  const done = quests
    .filter((quest): quest is DatedQuest =>
      Boolean(quest.status === "done" && quest.date),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || a.order - b.order);

  const years: QuestYear[] = [];
  for (const quest of done) {
    const year = quest.date.slice(0, 4);
    const last = years.at(-1);
    if (last?.year === year) last.quests.push(quest);
    else years.push({ year, quests: [quest] });
  }
  return years;
}

/** Done quests that carry a highlight stat, newest first. */
export function highlightQuests(quests: QuestType[]): QuestType[] {
  return groupDoneByYear(quests)
    .flatMap((group) => group.quests)
    .filter((quest) => quest.statValue && quest.statLabel);
}
