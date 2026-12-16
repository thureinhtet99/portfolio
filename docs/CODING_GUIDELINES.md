# CODING_GUIDELINES.md

This is the current folder structure:

```
├── app/                                        -> next.js routing, layout, metadata, route handlers
│   ├── loading.tsx                              -> scramble/typewriter loading screen (global)
│   ├── not-found.tsx
│   ├── layout.tsx                               -> root layout: fonts, providers, navbar/footer
│   ├── globals.css                              -> global styles, design tokens
│   │
│   ├── (public)/                                -> public route group (doesn't affect URLs)
│   │   ├── page.tsx                             -> renders <HomeView />
│   │   ├── layout.tsx                           -> passthrough wrapper
│   │   ├── about/
│   │   │   └── page.tsx                         -> renders <AboutView />
│   │   ├── contact/
│   │   │   └── page.tsx                         -> client contact form
│   │   ├── leave-a-note/
│   │   │   └── page.tsx                         -> renders <LeaveANoteView /> (giscus)
│   │   ├── quests/
│   │   │   └── page.tsx                         -> renders <QuestsView /> (quests trail map)
│   │   ├── projects/
│   │   │   ├── page.tsx                         -> renders <ProjectsView />
│   │   │   └── [slug]/
│   │   │       └── page.tsx                     -> renders <ProjectDetailView />
│   │   ├── timeline/
│   │   │   └── page.tsx                         -> renders <TimelineView />
│   │   └── posts/
│   │       ├── page.tsx                         -> renders <PostsView />
│   │       └── [slug]/
│   │           └── page.tsx                     -> renders <PostDetailView />
│   │
│   ├── admin/                                   -> admin route (auth-gated)
│   │   ├── layout.tsx
│   │   └── page.tsx                             -> login form or <AdminView />, based on session
│   │
│   └── api/                                     -> api endpoints, one folder per resource
│       ├── auth/[...all]/route.ts
│       ├── projects/route.ts
│       ├── timelines/route.ts
│       ├── quests/route.ts
│       ├── work-experiences/route.ts
│       ├── posts/route.ts
│       ├── settings/route.ts
│       ├── resume/route.ts
│       ├── send/route.ts
│       ├── upload/route.ts
│       ├── upload/video-signature/route.ts     -> signed direct-to-Cloudinary video uploads (admin)
│       ├── chat/route.ts                       -> AI assistant, streamed NDJSON
│       ├── chat/fit/route.ts                   -> job-description fit check
│       ├── chat/build-context.ts, chat/shared.ts
│       ├── chat-questions/route.ts             -> unanswered questions (admin)
│       ├── chat-settings/route.ts              -> assistant switch + budgets (admin)
│       └── github/contributors/route.ts
│
├── features/
│   ├── home/
│   │   ├── components/
│   │   │   ├── home-view.tsx
│   │   │   ├── widget-section.tsx
│   │   │   ├── github-activity-widget.tsx
│   │   │   ├── latest-posts-widget.tsx
│   │   │   ├── contributions-section.tsx
│   │   │   ├── pronounce-button.tsx
│   │   │   ├── location-map.tsx
│   │   │   └── location-map-client.tsx
│   │   └── services/
│   │       ├── katib.service.ts
│   │       └── location.service.ts
│   │
│   ├── about/
│   │   └── components/
│   │       └── about-view.tsx
│   │
│   ├── projects/
│   │   ├── components/
│   │   │   ├── projects-view.tsx
│   │   │   ├── project-showcase-card.tsx
│   │   │   ├── project-detail-view.tsx
│   │   │   ├── project-preview.tsx
│   │   │   └── contributors-section.tsx
│   │   └── services/
│   │       └── project.service.ts
│   │       (no data/ — DB-backed via app/api/projects)
│   │
│   ├── timeline/
│   │   ├── components/
│   │   │   ├── timeline-view.tsx
│   │   │   ├── work-experience-with-rail.tsx
│   │   │   └── timeline-year-rail.tsx
│   │   └── services/
│   │       ├── timeline.service.ts
│   │       └── work-experience.service.ts
│   │
│   ├── posts/
│   │   ├── components/
│   │   │   ├── posts-view.tsx
│   │   │   └── post-detail-view.tsx
│   │   └── services/
│   │       └── post.service.ts
│   │       (no data/ — DB-backed via app/api/posts)
│   │
│   ├── leave-a-note/
│   │   └── components/
│   │       └── leave-a-note-view.tsx
│   │
│   ├── quests/
│   │   ├── components/
│   │   │   ├── quests-view.tsx
│   │   │   ├── quest-entry.tsx
│   │   │   ├── trail-connector.tsx
│   │   │   └── trail.ts
│   │   ├── services/
│   │   │   └── quest.service.ts
│   │   └── utils.ts
│   │
│   ├── assistant/
│   │   ├── components/                      -> launcher (floating button + popover), panel, chat-message, prompt-input, fit-check tab, markdown
│   │   ├── hooks/                           -> use-assistant-chat.ts, use-fit-check.ts, use-contain-wheel.ts
│   │   ├── services/                        -> config.service.ts (switch, budgets, key check), usage.service.ts (cost, budget, unanswered log)
│   │   └── constants.ts, schema.ts, types.ts, prompt.ts (server-only)
│   │
│   └── admin/
│       ├── components/
│       │   ├── admin-view.tsx
│       │   ├── settings-section.tsx
│       │   ├── timelines-section.tsx
│       │   ├── quests-section.tsx
│       │   ├── work-experiences-section.tsx
│       │   ├── projects-section.tsx
│       │   ├── posts-section.tsx
│       │   └── assistant-section.tsx
│       ├── hooks/
│       │   └── use-admin-crud-section.ts
│       ├── data/
│       │   └── menu-items.tsx
│       └── constants.ts
│
├── components/                                  # shared/global only
│   ├── ui/                                       # shadcn primitives (new-york style)
│   │   ├── button.tsx, card.tsx, input.tsx, dialog.tsx, ...
│   │   ├── work-experience.tsx                   -> vendored registry component (ncdai/chanhdai.com)
│   │   ├── contribution-graph.tsx                -> vendored registry component
│   │   └── timescale.tsx                         -> horizontal timescale primitive (/timeline only)
│   ├── layout/
│   │   ├── top-navbar.tsx
│   │   ├── footer.tsx
│   │   └── data/
│   │       └── nav-links.ts
│   ├── providers/
│   │   └── query-provider.tsx
│   ├── shared/                                   # named exports only
│   │   ├── page-container.tsx, page-header.tsx    -> wrap every public page
│   │   ├── markdown.tsx, tag-list.tsx, widget-card.tsx, external-link.tsx
│   │   ├── social-links.tsx, project-links.tsx, project-credentials-panel.tsx, switch-field.tsx
│   │   ├── admin-list-section.tsx, admin-section-header.tsx, admin-item-card.tsx
│   │   ├── admin-item-actions.tsx, icon-action-button.tsx
│   │   ├── admin-form-card.tsx, form-field.tsx, form-actions.tsx
│   │   ├── file-dropzone.tsx, date-picker.tsx, media-upload-field.tsx, image-upload-field.tsx, settings-card.tsx
│   │   ├── confirm-dialog.tsx, delete-confirm-box.tsx
│   │   └── empty-state.tsx, custom-loading.tsx, scramble-loading.tsx
│
├── lib/
│   ├── api/                                      # route-handler helpers: handler, parse, response, crud
│   ├── schemas/                                  # Zod input schemas shared by routes and admin forms
│   ├── api-client.ts                             # client-side apiRequest
│   ├── auth.ts, auth-client.ts, require-admin.ts
│   ├── base-url.ts, cache-tags.ts, query-keys.ts
│   ├── settings.ts, settings-keys.ts             # keys are client-safe, settings.ts is server-only
│   ├── cloudinary.ts, video-upload.ts, github.ts, github-repo.ts, ids.ts
│   ├── coordinates.ts, rate-limit.ts, format.ts   # format.ts: formatDate / formatMonth
│   ├── get-cached-contributions.ts, fetch-contributions.ts
│   └── utils.ts
│
├── db/
│   ├── schema.ts
│   ├── client.ts                                 # picks turso.ts vs sqlite.ts based on VERCEL env
│   ├── turso.ts
│   ├── sqlite.ts
│   └── json-text.ts                              # jsonText() column type for list-like columns
│
├── drizzle/                                      # auto-generated, never hand-edited
│   ├── 0000_moaning_salo.sql … 0013_remove_quest_stats.sql
│   └── meta/
│
├── data/                                         # only cross-feature/global static data
│   └── countries.json                            # residence suggestions in admin settings
│
├── types/
│   └── index.type.ts
│
├── hooks/
│   ├── use-crud.ts                               # useCrudResource — generic admin CRUD via TanStack Query
│   ├── use-settings.ts                           # useSettings / useSaveSettings
│   ├── use-confirm-delete.ts
│   ├── use-media-upload.ts
│   ├── use-image-upload.ts
│   └── use-media-query.ts                        # useMediaQuery — matchMedia via useSyncExternalStore (false on the server)
│
├── config/
│   └── app-config.ts
│
├── scripts/
│   ├── create-admin.ts                           # npm run db:create-admin
│   ├── db-reset.ts                               # npm run db:reset
│   └── seed-local.ts                             # npm run db:seed
│
├── public/
│   ├── profile.jpg, profile.svg
│   └── TRH.png, TRH.svg
│
├── docs/
│   ├── PROJECT_MAP.md
│   ├── CODING_GUIDELINES.md
│   ├── DESIGN_SYSTEM.md
│
├── AGENTS.md                                     -> root agent instructions
├── drizzle.config.ts
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── tsconfig.json
├── components.json
├── package.json
└── .env.example
```

## Coding Standards

**Components**

- Functional only
- PascalCase
- Server Components by default; add `"use client"` only for state, effects, or browser APIs

**Hooks**

- Prefix with `use`
- Reusable, resource-agnostic logic (like CRUD or image upload) goes in `hooks/`, not copy-pasted per feature

**Utilities**

- camelCase

**Types**

- PascalCase
- Shared types (used by more than one feature) live in `types/index.type.ts`; feature-local types stay next to the component that uses them

**API routes**

- One `route.ts` per resource in `app/api/<resource>/`
- Method convention: `GET` list, `POST` create (201), `PUT` update (id in body), `PATCH` bulk reorder only (`{ items: [{ id, order }] }`), `DELETE` (`?id=` query param)
- Export each verb as `adminRoute(...)` (or `publicRoute(...)` for open reads) from `lib/api/handler.ts`; it checks the session and turns thrown errors into responses, so handlers contain no `try/catch`
- Always return `{ success: boolean, data?, error? }` via `ok()` / `fail()` from `lib/api/response.ts` (the streamed chat routes are the one documented exception)
- Validate with a Zod schema from `lib/schemas/` via `parseBody()` (the admin forms use the same schema): `400` on invalid input, `404` when a lookup misses (`updateById` / `deleteById` do this), `409` on a duplicate slug, `500` only for unexpected errors
- List-like columns are `jsonText()` columns: read and write plain arrays, never `JSON.parse` / `JSON.stringify`

**Prefer**

- Composition
- Reusable hooks (`useAdminCrudSection`, `useCrudResource`, `useImageUpload`, `useSettings`) over hand-rolled fetch/state per admin section
- Reusable components: public pages use `PageContainer` + `PageHeader`; Markdown goes through `Markdown`; new-tab links use `ExternalLink`; dates use `formatDate` / `formatMonth` from `lib/format.ts`, never `format(new Date(...))`

**Avoid**

- Prop drilling
- Deeply nested JSX
- Duplicate logic — especially duplicate fetch/mutation code in admin sections; use `useAdminCrudSection` / `useCrudResource`, and `apiRequest` for any other call to our API

**Always**

- Use TypeScript, no `any`
- Validate input with Zod (forms, and any user-supplied API payload that needs shape checks beyond required-field presence)
- Use async/await
- Return early
- Run `npm run lint` and `npm run typecheck` before considering a change done

## Naming Conventions

- Folders/files: `kebab-case` (except Next.js reserved files: `page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `not-found.tsx`)
- React components: `PascalCase`
- Hooks: `useCrudResource` in a file like `use-crud.ts`
- Utilities/constants: descriptive camelCase, or `UPPER_SNAKE_CASE` for true constants
- DB tables/columns: `snake_case` in SQL (via Drizzle's `text("column_name")`), `camelCase` in the TS schema object
- API resource folders match their DB table's plural/kebab form (`work-experiences` → `workExperience` table)
