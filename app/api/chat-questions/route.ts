import {
  deleteUnanswered,
  listUnanswered,
} from "@/features/assistant/services/usage.service";
import { adminRoute } from "@/lib/api/handler";
import { requireId } from "@/lib/api/parse";
import { HttpError, ok } from "@/lib/api/response";

export const dynamic = "force-dynamic";

// GET - Questions the assistant could not answer (last 30 days)
export const GET = adminRoute("Failed to fetch questions", async () =>
  ok(await listUnanswered()),
);

// DELETE - Remove one question
export const DELETE = adminRoute("Failed to delete question", async (req) => {
  if (!(await deleteUnanswered(requireId(req)))) {
    throw new HttpError(404, "Not found");
  }

  return ok();
});
