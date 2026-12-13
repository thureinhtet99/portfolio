import type { QuestCategory, QuestStatus } from "@/lib/schemas/quest";
import type { DemoCredentialType, WorkPositionType } from "@/types/index.type";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { jsonText, splitCommas } from "./json-text";

// Better Auth Tables
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", {
    mode: "timestamp",
  }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", {
    mode: "timestamp",
  }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

export const project = sqliteTable("project", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  startDate: text("start_date"),
  description: text("description"),
  image: text("image"),
  technologies: jsonText<string[]>("technologies", splitCommas),
  githubUrl: text("github_url"),
  liveUrl: text("live_url"),
  collaborators: jsonText<string[]>("collaborators", splitCommas),
  demoCredentials: jsonText<DemoCredentialType[]>("demo_credentials", () => []),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  order: integer("order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const workExperience = sqliteTable("work_experience", {
  id: text("id").primaryKey(),
  companyName: text("company_name").notNull(),
  companyWebsite: text("company_website"),
  positions: jsonText<WorkPositionType[]>("positions", () => []).notNull(),
  order: integer("order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

// Side quests: life outside work. `done` rows are the journal on /quests,
// `next` rows the "Next up" list. A row with statValue + statLabel is also
// shown as a highlight stat.
export const quest = sqliteTable("quest", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").$type<QuestCategory>().notNull(),
  status: text("status").$type<QuestStatus>().notNull().default("done"),
  date: text("date"),
  location: text("location"),
  description: text("description"),
  image: text("image"),
  // A quest shows a photo or a video, never both (checked in lib/schemas/quest.ts).
  video: text("video"),
  credential: text("credential"),
  statValue: text("stat_value"),
  statLabel: text("stat_label"),
  order: integer("order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const setting = sqliteTable("setting", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const post = sqliteTable("post", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  body: text("body").notNull(),
  tags: jsonText<string[]>("tags", splitCommas),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  order: integer("order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const timeline = sqliteTable("timeline", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  year: text("year").notNull(),
  description: text("description"),
  order: integer("order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

// AI assistant: one row per UTC day, cost kept in integer micro-dollars so the
// budget maths never touches floats.
export const chatUsage = sqliteTable("chat_usage", {
  day: text("day").primaryKey(), // YYYY-MM-DD (UTC)
  requests: integer("requests").notNull().default(0),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  costMicroUsd: integer("cost_micro_usd").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

// Questions the assistant could not answer. Text only: no IP, no identifiers.
export const chatUnanswered = sqliteTable("chat_unanswered", {
  id: text("id").primaryKey(),
  question: text("question").notNull(),
  page: text("page"), // path the visitor was on, e.g. /projects/ledgerly
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
