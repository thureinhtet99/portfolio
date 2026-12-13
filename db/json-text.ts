import { customType } from "drizzle-orm/sqlite-core";

/** Fallback for legacy rows that stored a plain comma-separated list. */
export function splitCommas(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * A TEXT column that holds JSON. Drizzle stringifies on write and parses on
 * read, so no caller touches `JSON.parse`/`JSON.stringify`. The SQL type is
 * plain `text`, so it needs no migration. A value that is not valid JSON is
 * passed to `fallback` instead of throwing, so one legacy row cannot take a
 * page down.
 */
export function jsonText<T>(name: string, fallback: (raw: string) => T) {
  return customType<{ data: T; driverData: string }>({
    dataType: () => "text",
    toDriver: (value) => JSON.stringify(value),
    fromDriver: (value) => {
      try {
        return JSON.parse(value) as T;
      } catch {
        return fallback(value);
      }
    },
  })(name);
}
