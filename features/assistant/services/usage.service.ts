import { db } from "@/db/client";
import { chatUnanswered, chatUsage } from "@/db/schema";
import type { GenerateContentResponseUsageMetadata } from "@google/genai";
import { desc, eq, like, lt, sql } from "drizzle-orm";
import { INPUT_LIMITS, PRICING, UNANSWERED_RETENTION_DAYS } from "../constants";

type TokenUsage = Pick<
  GenerateContentResponseUsageMetadata,
  "promptTokenCount" | "candidatesTokenCount" | "thoughtsTokenCount"
>;

const MICRO = 1_000_000;

/** UTC day key, e.g. `2026-10-30`. */
const dayKey = (date = new Date()) => date.toISOString().slice(0, 10);

/** Billed input tokens. Gemini's prompt count already includes cached tokens. */
const inputTokensOf = (usage: TokenUsage) => usage.promptTokenCount ?? 0;

/** Billed output tokens: the answer plus the model's thinking. */
const outputTokensOf = (usage: TokenUsage) =>
  (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0);

/**
 * Cost of one request in integer micro-dollars. Cached tokens are billed at
 * the normal input rate here on purpose: over-counting keeps the cap
 * conservative.
 */
export function computeCostMicroUsd(usage: TokenUsage): number {
  return Math.ceil(
    inputTokensOf(usage) * PRICING.input +
      outputTokensOf(usage) * PRICING.output,
  );
}

/** Adds one request to today's totals. Skipped when the response carried no usage (e.g. aborted before the first chunk). */
export async function recordUsage(usage: TokenUsage | undefined) {
  if (!usage) return;

  const inputTokens = inputTokensOf(usage);
  const outputTokens = outputTokensOf(usage);
  if (inputTokens === 0 && outputTokens === 0) return;

  const costMicroUsd = computeCostMicroUsd(usage);

  await db
    .insert(chatUsage)
    .values({
      day: dayKey(),
      requests: 1,
      inputTokens,
      outputTokens,
      costMicroUsd,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: chatUsage.day,
      set: {
        requests: sql`${chatUsage.requests} + 1`,
        inputTokens: sql`${chatUsage.inputTokens} + ${inputTokens}`,
        outputTokens: sql`${chatUsage.outputTokens} + ${outputTokens}`,
        costMicroUsd: sql`${chatUsage.costMicroUsd} + ${costMicroUsd}`,
        updatedAt: new Date(),
      },
    });
}

export type UsageSummary = {
  todayUsd: number;
  monthUsd: number;
  monthRequests: number;
};

export async function getUsageSummary(): Promise<UsageSummary> {
  const today = dayKey();
  const month = today.slice(0, 7);

  const [row] = await db
    .select({
      todayMicroUsd: sql<number>`coalesce(sum(case when ${chatUsage.day} = ${today} then ${chatUsage.costMicroUsd} else 0 end), 0)`,
      monthMicroUsd: sql<number>`coalesce(sum(${chatUsage.costMicroUsd}), 0)`,
      monthRequests: sql<number>`coalesce(sum(${chatUsage.requests}), 0)`,
    })
    .from(chatUsage)
    .where(like(chatUsage.day, `${month}-%`));

  return {
    todayUsd: Number(row?.todayMicroUsd ?? 0) / MICRO,
    monthUsd: Number(row?.monthMicroUsd ?? 0) / MICRO,
    monthRequests: Number(row?.monthRequests ?? 0),
  };
}

export async function isOverBudget(limits: {
  dailyUsd: number;
  monthlyUsd: number;
}): Promise<boolean> {
  const { todayUsd, monthUsd } = await getUsageSummary();
  return todayUsd >= limits.dailyUsd || monthUsd >= limits.monthlyUsd;
}

/** Collapse whitespace, strip control characters and cap the length. */
export function sanitizeQuestion(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, INPUT_LIMITS.maxUnansweredChars);
}

export async function purgeOldUnanswered() {
  const cutoff = new Date(
    Date.now() - UNANSWERED_RETENTION_DAYS * 24 * 60 * 60 * 1000,
  );
  await db.delete(chatUnanswered).where(lt(chatUnanswered.createdAt, cutoff));
}

export async function logUnanswered(question: string, page?: string | null) {
  const clean = sanitizeQuestion(question);
  if (!clean) return;

  await db.insert(chatUnanswered).values({
    id: crypto.randomUUID(),
    question: clean,
    page: page ? page.slice(0, 200) : null,
    createdAt: new Date(),
  });

  await purgeOldUnanswered();
}

export async function listUnanswered() {
  await purgeOldUnanswered();

  return db
    .select()
    .from(chatUnanswered)
    .orderBy(desc(chatUnanswered.createdAt))
    .limit(200)
    .all();
}

/** Deletes one logged question; false when there was no such id. */
export async function deleteUnanswered(id: string): Promise<boolean> {
  const deleted = await db
    .delete(chatUnanswered)
    .where(eq(chatUnanswered.id, id))
    .returning({ id: chatUnanswered.id });

  return deleted.length > 0;
}
