import {
  getAssistantConfig,
  isAssistantKeyConfigured,
} from "@/features/assistant/services/config.service";
import { isOverBudget } from "@/features/assistant/services/usage.service";
import type { ChatErrorCode } from "@/features/assistant/types";
import { ApiError, GoogleGenAI, type Part } from "@google/genai";
import { NextResponse } from "next/server";
import type { ContextDoc } from "./build-context";

export const jsonError = (
  code: ChatErrorCode,
  message: string,
  status: number,
) => NextResponse.json({ error: code, message }, { status });

/** Call only after `checkAssistantAccess()` has confirmed the key is set. */
export const createGeminiClient = () =>
  new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Cheap guards shared by every assistant route, in the order they should run:
 * API key present, owner switch on, spending cap not reached.
 * Returns an error response to send, or null when the request may proceed.
 */
export async function checkAssistantAccess(): Promise<NextResponse | null> {
  if (!isAssistantKeyConfigured()) {
    return jsonError("disabled", "The assistant is not available.", 503);
  }

  const config = await getAssistantConfig();
  if (!config.enabled) {
    return jsonError("disabled", "The assistant is not available.", 503);
  }

  if (await isOverBudget(config)) {
    return jsonError(
      "paused",
      "The assistant is taking a break. Please use the contact form instead.",
      503,
    );
  }

  return null;
}

const isAbort = (error: unknown) =>
  error instanceof Error && error.name === "AbortError";

/** Map an SDK error to something safe to show a visitor, or null if they left. */
export function toVisitorError(
  error: unknown,
  signal?: AbortSignal,
): { code: ChatErrorCode; message: string } | null {
  // The visitor closed the panel: nothing to report.
  if (signal?.aborted || isAbort(error)) return null;

  if (error instanceof ApiError && [429, 500, 503].includes(error.status)) {
    return {
      code: "busy",
      message: "The assistant is busy right now. Please try again in a moment.",
    };
  }

  // Never forward upstream details to the visitor.
  console.error(
    "Assistant request failed:",
    error instanceof ApiError ? `${error.status} ${error.message}` : error,
  );
  return {
    code: "failed",
    message: "Something went wrong. Please try again, or use the contact form.",
  };
}

const escapeAttribute = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * The portfolio documents as text parts, one `<document>` per doc, so the
 * model can name a document by its id. They go first in the request and stay
 * byte-stable, which lets Gemini's implicit cache reuse them.
 */
export function toDocumentParts(docs: ContextDoc[]): Part[] {
  return docs.map((doc) => ({
    text: `<document id="${escapeAttribute(doc.id)}" title="${escapeAttribute(doc.title)}" url="${escapeAttribute(doc.url)}">\n${doc.text.replace(/<\/document>/gi, "")}\n</document>`,
  }));
}
