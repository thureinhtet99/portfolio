import { db } from "@/db/client";
import { chatUnanswered, chatUsage } from "@/db/schema";
import type Anthropic from "@anthropic-ai/sdk";
import { desc, eq, like, lt, sql } from "drizzle-orm";
import { INPUT_LIMITS, PRICING, UNANSWERED_RETENTION_DAYS } from "../constants";

type TokenUsage = Pick<
  Anthropic.Usage,
  | "input_tokens"
  | "output_tokens"
  | "cache_creation_input_tokens"
  | "cache_read_input_tokens"
>;

const MICRO = 1_000_000;

/** UTC day key, e.g. `2026-10-30`. */
const dayKey = (date = new Date()) => date.toISOString().slice(0, 10);

/**
 * Cost of one request in integer micro-dollars. Cache reads are billed at the
 * normal input rate here on purpose: over-counting keeps the cap conservative.
 */
export function computeCostMicroUsd(usage: TokenUsage): number {
  const cacheWrite = usage.cache_creation_input_tokens ?? 0;
  const cacheRead = usage.cache_read_input_tokens ?? 0;
  const promptTokens = usage.input_tokens + cacheWrite + cacheRead;
  const isLong = promptTokens > PRICING.longPromptThreshold;

  const inputRate = isLong ? PRICING.inputLong : PRICING.input;
  const outputRate = isLong ? PRICING.outputLong : PRICING.output;

  return Math.ceil(
    usage.input_tokens * inputRate +
      cacheWrite * inputRate * PRICING.cacheWriteMultiplier +
      cacheRead * inputRate +
      usage.output_tokens * outputRate,
  );
}

export async function recordUsage(usage: TokenUsage) {
  const costMicroUsd = computeCostMicroUsd(usage);
  const inputTokens =
    usage.input_tokens +
    (usage.cache_creation_input_tokens ?? 0) +
    (usage.cache_read_input_tokens ?? 0);

  await db
    .insert(chatUsage)
    .values({
      day: dayKey(),
      requests: 1,
      inputTokens,
      outputTokens: usage.output_tokens,
      costMicroUsd,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: chatUsage.day,
      set: {
        requests: sql`${chatUsage.requests} + 1`,
        inputTokens: sql`${chatUsage.inputTokens} + ${inputTokens}`,
        outputTokens: sql`${chatUsage.outputTokens} + ${usage.output_tokens}`,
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
