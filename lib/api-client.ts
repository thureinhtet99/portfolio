type ApiEnvelope<T> = { success: boolean; data?: T; error?: string };

/**
 * Calls one of our API routes and unwraps its `{ success, data, error }`
 * envelope. A failure throws an `Error` carrying the server's message, or
 * `fallback` when the response had none (e.g. an HTML error page).
 */
export async function apiRequest<T = undefined>(
  url: string,
  init: RequestInit | undefined,
  fallback: string,
): Promise<T> {
  const res = await fetch(url, init);

  let json: ApiEnvelope<T> | null = null;
  try {
    json = await res.json();
  } catch {
    // Not JSON: fall through to the fallback message.
  }

  if (!res.ok || !json?.success) throw new Error(json?.error || fallback);
  return json.data as T;
}

/** `RequestInit` for a JSON body. */
export function jsonRequest(
  method: "POST" | "PUT" | "PATCH",
  body: unknown,
): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}
