import { cn } from "@/lib/utils";
import type { ComponentType, ReactNode } from "react";

/** A homepage widget: bordered panel with an accent icon, a title and an optional aside on the right. */
export function WidgetCard({
  icon: Icon,
  title,
  aside,
  className,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  title: ReactNode;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "w-full rounded-md border border-muted-foreground/20 p-4 sm:p-5",
        className,
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-4 text-primary" aria-hidden="true" />
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </div>
  );
}
