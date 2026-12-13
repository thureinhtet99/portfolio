import * as z from "zod";
import { idSchema, requiredText } from "./common";

// Client-safe: the admin form and the public page both read these.
export const QUEST_CATEGORIES = [
  "skill",
  "travel",
  "milestone",
  "build",
] as const;
export type QuestCategory = (typeof QUEST_CATEGORIES)[number];

/** `done` quests fill the journal; `next` quests are the "Next up" list. */
export const QUEST_STATUSES = ["done", "next"] as const;
export type QuestStatus = (typeof QUEST_STATUSES)[number];

const optionalText = (max: number) => z.string().trim().max(max).optional();

const questFields = z.object({
  title: requiredText("Title").pipe(z.string().max(120)),
  category: z.enum(QUEST_CATEGORIES, {
    errorMap: () => ({ message: "Pick a category" }),
  }),
  status: z.enum(QUEST_STATUSES, {
    errorMap: () => ({ message: "Pick a status" }),
  }),
  /** Month, "YYYY-MM"; empty for a quest that hasn't happened yet. */
  date: z
    .string()
    .trim()
    .regex(/^(\d{4}-(0[1-9]|1[0-2]))?$/, "Date must be a month, e.g. 2025-03")
    .optional(),
  location: optionalText(120),
  description: optionalText(5000),
  image: optionalText(1000),
  video: optionalText(1000),
  credential: optionalText(120),
  statValue: optionalText(16),
  statLabel: optionalText(40),
});

type QuestFields = z.output<typeof questFields>;

function checkQuest(quest: QuestFields, ctx: z.RefinementCtx) {
  if (quest.status === "done" && !quest.date) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["date"],
      message: "A completed quest needs the month it happened",
    });
  }
  if (quest.image && quest.video) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["video"],
      message: "A quest has a photo or a video, not both",
    });
  }
  if (Boolean(quest.statValue) !== Boolean(quest.statLabel)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["statValue"],
      message: "A highlight stat needs both a value and a label",
    });
  }
}

export const questInputSchema = questFields.superRefine(checkQuest);

export const questUpdateSchema = questFields
  .extend({ id: idSchema })
  .superRefine(checkQuest);
