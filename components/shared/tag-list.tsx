import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Tag } from "lucide-react";

/**
 * A row of tag badges behind a tag icon. With `limit`, the rest collapse into
 * a "+N" badge. Renders nothing for an empty list.
 */
export function TagList({
  tags,
  limit,
  className,
}: {
  tags: readonly string[] | null | undefined;
  limit?: number;
  className?: string;
}) {
  if (!tags?.length) return null;

  const visible = limit ? tags.slice(0, limit) : tags;
  const hidden = tags.length - visible.length;

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <Tag className="size-4" aria-hidden="true" />
      {visible.map((tag) => (
        <Badge key={tag} variant="outline">
          {tag}
        </Badge>
      ))}
      {hidden > 0 && <Badge variant="outline">+{hidden}</Badge>}
    </div>
  );
}
