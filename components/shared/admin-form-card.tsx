import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from "react";

/** Card shell for the add / edit form of an admin list section. */
export function AdminFormCard({ children }: { children: ReactNode }) {
  return (
    <Card>
      <CardContent className="pt-6 space-y-4">{children}</CardContent>
    </Card>
  );
}
