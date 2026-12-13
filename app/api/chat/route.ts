import {
  ASSISTANT_MODEL,
  MAX_OUTPUT_TOKENS,
  RATE_LIMITS,
} from "@/features/assistant/constants";
import {
  CITE_TOOL_NAME,
  DOCUMENTS_INTRO,
  SYSTEM_PROMPT,
  UNANSWERED_TOOL_NAME,
} from "@/features/assistant/prompt";
import {
  type ChatMessage,
  chatRequestSchema,
  citeToolInputSchema,
  unansweredToolInputSchema,
} from "@/features/assistant/schema";
import {
  logUnanswered,
  recordUsage,
} from "@/features/assistant/services/usage.service";
import type { ChatStreamEvent } from "@/features/assistant/types";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import {
  type Content,
  FinishReason,
  type FunctionCall,
  FunctionCallingConfigMode,
  type FunctionDeclaration,
  type GenerateContentResponseUsageMetadata,
  ThinkingLevel,
} from "@google/genai";
import { NextResponse } from "next/server";
import {
  type ContextDoc,
  buildContextDocs,
  findPageDoc,
} from "./build-context";
import {
  checkAssistantAccess,
  createGeminiClient,
  jsonError,
  toDocumentParts,
  toVisitorError,
} from "./shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const functionDeclarations: FunctionDeclaration[] = [
  {
    name: CITE_TOOL_NAME,
    description:
      "List the documents the reply was based on, so the visitor can open them. Call it once, after replying to the visitor.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        ids: {
          type: "array",
          items: { type: "string" },
          description:
            "Ids of the documents used, from the id attribute of their <document> tag.",
        },
      },
      required: ["ids"],
    },
  },
  {
    name: UNANSWERED_TOOL_NAME,
    description:
      "Record a genuine question about the portfolio owner's work or background that the documents cannot answer, so the owner can add the missing content. Call it once, after replying to the visitor.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        question: {
          type: "string",
          description: "The visitor's question, restated briefly.",
        },
      },
      required: ["question"],
    },
  },
];

// Finish reasons that mean Gemini blocked the reply rather than completing it.
const REFUSAL_REASONS = new Set<FinishReason>([
  FinishReason.SAFETY,
  FinishReason.PROHIBITED_CONTENT,
  FinishReason.BLOCKLIST,
  FinishReason.SPII,
]);

/**
 * The documents and the intro go first, in the same turn as the visitor's
 * first message, so the request prefix stays stable for implicit caching.
 * The schema guarantees the history starts with a user message.
 */
function toContents(
  docs: ContextDoc[],
  intro: string,
  [first, ...rest]: ChatMessage[],
): Content[] {
  const toContent = (message: ChatMessage): Content => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  });

  return [
    {
      role: "user",
      parts: [
        ...toDocumentParts(docs),
        { text: intro },
        { text: first.content },
      ],
    },
    ...rest.map(toContent),
  ];
}

export async function POST(req: Request) {
  if (
    isRateLimited(
      `chat:${getClientIp(req)}`,
      RATE_LIMITS.chat.limit,
      RATE_LIMITS.chat.windowMs,
    )
  ) {
    return jsonError(
      "rate_limited",
      "Too many messages. Please wait a few minutes and try again.",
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

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const blocked = await checkAssistantAccess();
  if (blocked) return blocked;

  const docs = await buildContextDocs();
  const focus = findPageDoc(docs, parsed.data.page);
  const intro = focus
    ? `${DOCUMENTS_INTRO}\nThe visitor is currently viewing "${focus.title}" (${focus.url}). If their question is ambiguous, assume it is about this page.`
    : DOCUMENTS_INTRO;
  const contents = toContents(docs, intro, parsed.data.messages);

  // Aborted when the visitor disconnects or closes the panel.
  const abort = new AbortController();
  const onClientAbort = () => abort.abort();
  req.signal.addEventListener("abort", onClientAbort, { once: true });

  const encoder = new TextEncoder();

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatStreamEvent) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));

      const calls: FunctionCall[] = [];
      let usage: GenerateContentResponseUsageMetadata | undefined;
      let finishReason: FinishReason | undefined;
      let promptBlocked = false;

      try {
        const stream = await createGeminiClient().models.generateContentStream({
          model: ASSISTANT_MODEL,
          contents,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            maxOutputTokens: MAX_OUTPUT_TOKENS,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            tools: [{ functionDeclarations }],
            toolConfig: {
              functionCallingConfig: { mode: FunctionCallingConfigMode.AUTO },
            },
            abortSignal: abort.signal,
          },
        });

        for await (const chunk of stream) {
          // Each chunk repeats the running totals; the last one is final.
          if (chunk.usageMetadata) usage = chunk.usageMetadata;
          if (chunk.promptFeedback?.blockReason) promptBlocked = true;

          const candidate = chunk.candidates?.[0];
          if (candidate?.finishReason) finishReason = candidate.finishReason;

          for (const part of candidate?.content?.parts ?? []) {
            if (part.thought) continue;
            if (part.functionCall) calls.push(part.functionCall);
            else if (part.text) send({ t: "text", v: part.text });
          }
        }

        await recordUsage(usage);

        if (
          promptBlocked ||
          (finishReason && REFUSAL_REASONS.has(finishReason))
        ) {
          send({
            t: "error",
            code: "refused",
            message: "I can't help with that request.",
          });
          return;
        }

        const docsById = new Map(docs.map((doc) => [doc.id, doc]));
        const cited = new Set<string>();

        for (const call of calls) {
          if (call.name === CITE_TOOL_NAME) {
            const input = citeToolInputSchema.safeParse(call.args);
            if (!input.success) continue;

            // Only ids of real documents become links; anything else is dropped.
            for (const id of input.data.ids) {
              const doc = docsById.get(id);
              if (!doc || cited.has(doc.id)) continue;
              cited.add(doc.id);
              send({ t: "cite", id: doc.id, title: doc.title, url: doc.url });
            }
          } else if (call.name === UNANSWERED_TOOL_NAME) {
            const input = unansweredToolInputSchema.safeParse(call.args);
            if (input.success) {
              await logUnanswered(input.data.question, focus?.url ?? null);
            }
          }
        }

        send({ t: "done" });
      } catch (error) {
        const visitorError = toVisitorError(error, abort.signal);
        if (visitorError) send({ t: "error", ...visitorError });
      } finally {
        req.signal.removeEventListener("abort", onClientAbort);
        try {
          controller.close();
        } catch {
          // Already closed: the visitor cancelled the stream.
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
