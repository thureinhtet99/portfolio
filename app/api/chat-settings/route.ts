import {
  getAssistantConfig,
  isAssistantKeyConfigured,
} from "@/features/assistant/services/config.service";
import { getUsageSummary } from "@/features/assistant/services/usage.service";
import { adminRoute } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";

export const dynamic = "force-dynamic";

// GET - Live assistant switch, budgets and spend, for the admin dashboard
export const GET = adminRoute(
  "Failed to fetch assistant settings",
  async () => {
    const [config, usage] = await Promise.all([
      getAssistantConfig(),
      getUsageSummary(),
    ]);

    return ok({
      apiKeyConfigured: isAssistantKeyConfigured(),
      config,
      usage,
    });
  },
);
