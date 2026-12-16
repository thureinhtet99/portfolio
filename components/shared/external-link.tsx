import type { ComponentProps } from "react";

/** A link that opens in a new tab, always with `rel="noopener noreferrer"`. */
export function ExternalLink(
  props: Omit<ComponentProps<"a">, "target" | "rel">,
) {
  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}
