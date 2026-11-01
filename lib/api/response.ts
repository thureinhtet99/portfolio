import { NextResponse } from "next/server";

/** Thrown from a route body to short-circuit with a specific status. */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

/** `{ success: true, data? }`, the shape every admin client reads. */
export function ok<T>(data?: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

/** `{ success: false, error }`. */
export function fail(error: string, status = 500) {
  return NextResponse.json({ success: false, error }, { status });
}
