import { UnauthorizedError, requireAdminSession } from "@/lib/require-admin";
import { NextRequest } from "next/server";
import * as z from "zod";
import { HttpError, fail } from "./response";

type RouteHandler = (req: NextRequest) => Promise<Response> | Response;

// SQLite and libsql report it as "UNIQUE constraint failed: table.column"; the
// driver error may be wrapped, so look through `cause` too.
function uniqueViolationColumn(error: unknown): string | null {
  for (let e = error; e instanceof Error; e = e.cause) {
    const match = /UNIQUE constraint failed: \w+\.(\w+)/.exec(e.message);
    if (match) return match[1];
  }
  return null;
}

function toResponse(error: unknown, fallback: string) {
  if (error instanceof UnauthorizedError) return fail("Unauthorized", 401);
  if (error instanceof HttpError) return fail(error.message, error.status);
  if (error instanceof z.ZodError) {
    return fail(error.issues[0]?.message ?? "Invalid request", 400);
  }

  const column = uniqueViolationColumn(error);
  if (column) return fail(`That ${column} is already in use`, 409);

  console.error(fallback, error);
  return fail(fallback, 500);
}

/**
 * Wraps a route handler with error mapping: `UnauthorizedError` → 401,
 * `HttpError` → its status, `ZodError` → 400 with the first issue, a UNIQUE
 * violation → 409, anything else → a logged, generic 500 (no raw SQL text).
 */
export function publicRoute(fallback: string, handler: RouteHandler) {
  return async (req: NextRequest) => {
    try {
      return await handler(req);
    } catch (error) {
      return toResponse(error, fallback);
    }
  };
}

/** Like `publicRoute`, but rejects callers without an admin session first. */
export function adminRoute(fallback: string, handler: RouteHandler) {
  return publicRoute(fallback, async (req) => {
    await requireAdminSession(req);
    return handler(req);
  });
}
