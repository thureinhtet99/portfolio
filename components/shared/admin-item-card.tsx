import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

/** Bordered row card for an admin list; the border turns primary while the item is being edited. */
export function AdminItemCard({
  isEditing,
  className,
  children,
}: {
  isEditing?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card
      className={cn(
        "border border-muted-foreground/20 hover:border-muted-foreground",
        isEditing && "border-primary",
        className,
      )}
    >
      <CardContent className="px-4">{children}</CardContent>
    </Card>
  );
}
