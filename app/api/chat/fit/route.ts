import {
  ASSISTANT_MODEL,
  FIT_MAX_OUTPUT_TOKENS,
  FIT_MAX_REQUIREMENTS,
  RATE_LIMITS,
} from "@/features/assistant/constants";
import { FIT_JOB_INTRO, FIT_SYSTEM_PROMPT } from "@/features/assistant/prompt";
import { fitCheckRequestSchema } from "@/features/assistant/schema";
import { recordUsage } from "@/features/assistant/services/usage.service";
import type { FitCheckResult } from "@/features/assistant/types";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import { ThinkingLevel } from "@google/genai";
import { NextResponse } from "next/server";
import * as z from "zod/v4";
import { buildContextDocs } from "../build-context";
import {
  checkAssistantAccess,
  createGeminiClient,
  jsonError,
  toDocumentParts,
  toVisitorError,
} from "../shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (
    isRateLimited(
      `fit:${getClientIp(req)}`,
      RATE_LIMITS.fit.limit,
      RATE_LIMITS.fit.windowMs,
    )
  ) {
    return jsonError(
      "rate_limited",
      "Too many fit checks. Please try again later.",
      429,
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const parsed = fitCheckRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const blocked = await checkAssistantAccess();
  if (blocked) return blocked;

  const docs = await buildContextDocs();

  // Gemini enforces this JSON schema, enums included. The reply is still
  // parsed with the same schema below, because model output is untrusted.
  const sourceIds = docs.map((doc) => doc.id);
  const outputSchema = z.object({
    summary: z.string(),
    requirements: z
      .array(
        z.object({
          requirement: z.string(),
          match: z.enum(["strong", "partial", "gap"]),
          evidence: z.string(),
          sourceId: z
            .enum(["none", ...sourceIds])
            .describe(
              'Id of the best supporting document, or "none" for a gap.',
            ),
        }),
      )
      .max(FIT_MAX_REQUIREMENTS),
  });

  // Gemini accepts a subset of JSON Schema that has no `$schema` keyword.
  const responseJsonSchema = z.toJSONSchema(outputSchema);
  delete responseJsonSchema.$schema;

  // The job description is untrusted: drop anything that could close our tag.
  const jobDescription = parsed.data.jobDescription.replace(
    /<\/?job_description>/gi,
    "",
  );

  try {
    const response = await createGeminiClient().models.generateContent({
      model: ASSISTANT_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            ...toDocumentParts(docs),
            {
              text: `${FIT_JOB_INTRO}\n<job_description>\n${jobDescription}\n</job_description>`,
            },
          ],
        },
      ],
      config: {
        systemInstruction: FIT_SYSTEM_PROMPT,
        maxOutputTokens: FIT_MAX_OUTPUT_TOKENS,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseJsonSchema,
        abortSignal: req.signal,
      },
    });

    await recordUsage(response.usageMetadata);

    const output = parseOutput(response.text, outputSchema);
    if (!output) {
      return jsonError("refused", "I can't analyse that job description.", 422);
    }

    const sources = new Map(docs.map((doc) => [doc.id, doc]));
    const result: FitCheckResult = {
      summary: output.summary,
      requirements: output.requirements.map(
        ({ requirement, match, evidence, sourceId }) => {
          const doc = sources.get(sourceId);
          return {
            requirement,
            match,
            evidence,
            source: doc ? { id: doc.id, title: doc.title, url: doc.url } : null,
          };
        },
      ),
    };

    return NextResponse.json(result);
  } catch (error) {
    const visitorError = toVisitorError(error, req.signal);
    if (!visitorError) return new Response(null, { status: 499 });

    return jsonError(
      visitorError.code,
      visitorError.message,
      visitorError.code === "busy" ? 503 : 500,
    );
  }
}

/** The model's JSON reply checked against `schema`, or null when it was blocked, cut off or malformed. */
function parseOutput<S extends z.ZodType>(
  text: string | undefined,
  schema: S,
): z.output<S> | null {
  if (!text) return null;
  try {
    const result = schema.safeParse(JSON.parse(text));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
