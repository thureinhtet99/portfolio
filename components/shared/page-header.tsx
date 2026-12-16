import type { ReactNode } from "react";

/** The title block of a public page: one left-aligned h1 and an optional subtitle. */
export function PageHeader({
  title,
  description,
}: {
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <header className="space-y-2">
      <h1 className="text-4xl font-bold tracking-[-0.02em]">{title}</h1>
      {description && (
        <p className="max-w-prose leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </header>
  );
}
