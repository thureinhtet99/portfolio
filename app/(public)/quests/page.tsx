import { QuestsView } from "@/features/quests/components/quests-view";
import { getQuests } from "@/features/quests/services/quest.service";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Side Quests",
  description:
    "Side quests of Thu Rein Htet: skills, trips and milestones outside work.",
};

export default async function QuestsPage() {
  const quests = await getQuests();

  return <QuestsView quests={quests} />;
}
