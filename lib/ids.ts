/** Prefixed unique id, e.g. `newId("post")` → `post_3f2a…`. */
export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}
