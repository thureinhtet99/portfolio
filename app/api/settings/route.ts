import { db } from "@/db/client";
import { setting } from "@/db/schema";
import { adminRoute } from "@/lib/api/handler";
import { parseBody } from "@/lib/api/parse";
import { ok } from "@/lib/api/response";
import { CACHE_TAGS, expireCache } from "@/lib/cache-tags";
import { destroyByUrl, type CloudinaryResourceType } from "@/lib/cloudinary";
import { getSettings } from "@/lib/settings";
import { SETTINGS_KEYS } from "@/lib/settings-keys";
import { inArray, sql } from "drizzle-orm";
import * as z from "zod";

// Every key the admin may write. The view counter is owned by the homepage.
const WRITABLE_KEYS = Object.values(SETTINGS_KEYS).filter(
  (key) => key !== SETTINGS_KEYS.SITE_VIEWS,
) as [string, ...string[]];

const settingKey = z.enum(WRITABLE_KEYS, { message: "Unknown setting" });
const settingValue = z.string({ required_error: "Value is required" });

const saveSettingsSchema = z.object({
  settings: z.record(settingKey, settingValue, {
    required_error: "No settings provided",
  }),
});

// `{ settings: { key: value, ... } }` saves several keys in one request. The
// single-key form `{ key, value }` is still accepted and normalized to it.
const normalizeBody = (body: unknown) =>
  typeof body === "object" && body !== null && "key" in body
    ? {
        settings: {
          [String(body.key)]: "value" in body ? body.value : undefined,
        },
      }
    : body;

// Settings that hold an uploaded file, replaced files are deleted from Cloudinary.
const FILE_SETTINGS: Record<string, CloudinaryResourceType> = {
  [SETTINGS_KEYS.PROFILE_IMAGE]: "image",
  [SETTINGS_KEYS.RESUME]: "raw",
};

// GET - every setting, for the admin dashboard (the public site reads them server-side)
export const GET = adminRoute("Failed to fetch settings", async () =>
  ok(await getSettings()),
);

// POST - create or update settings
export const POST = adminRoute("Failed to save settings", async (req) => {
  const { settings } = await parseBody(
    req,
    z.preprocess(normalizeBody, saveSettingsSchema),
  );
  const entries = Object.entries(settings) as [string, string][];
  const now = new Date();

  const fileKeys = entries
    .map(([key]) => key)
    .filter((key) => key in FILE_SETTINGS);
  const previous = fileKeys.length
    ? await db.select().from(setting).where(inArray(setting.key, fileKeys))
    : [];

  await Promise.all(
    entries.map(([key, value]) =>
      db
        .insert(setting)
        .values({ id: crypto.randomUUID(), key, value, updatedAt: now })
        .onConflictDoUpdate({
          target: setting.key,
          set: { value: sql`excluded.value`, updatedAt: now },
        }),
    ),
  );
  expireCache(CACHE_TAGS.settings);

  await Promise.all(
    previous
      .filter(
        (row) =>
          row.value && settings[row.key] && row.value !== settings[row.key],
      )
      .map((row) => destroyByUrl(row.value, FILE_SETTINGS[row.key])),
  );

  return ok();
});
