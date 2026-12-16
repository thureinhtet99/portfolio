# Design System

This document is the single source of truth for spacing, type, color, motion, and component rules across the site. Every new component or page should be checkable against this file. It reflects `app/globals.css` and the components that consume it as they currently exist.

## 1. Design Principles

1. **One voice, not a theme picker.** The site locks to a **single fixed dark theme**. No light mode, no accent picker, no background-effect toggle.
2. **Terminal-adjacent, all the way through.** Unlike a typical "monospace for metadata only" pattern, this site sets its primary UI font to a monospace face site-wide and leans into developer-tool visual cues: a `~ / route / path` breadcrumb in the navbar, traffic-light dots on project preview cards, monospace status/footer text. It's a professional/backend-leaning portfolio, not a novelty terminal-cosplay site — the motif is consistent but restrained.
3. **Content is the hero, chrome is quiet.** Cards, borders exist to organize, not decorate. Prefer whitespace over heavy borders where possible; borders are always low-opacity (`border-muted-foreground/20`).
4. **Motion signals hierarchy, not decoration.** Entrance animation communicates "this is now in view" — nothing loops or draws attention for its own sake except the intentional loading-screen scramble and the availability-dot ping.
5. **Everything degrades to plain text or a calm fallback.** Live widgets (GitHub activity, contributions heatmap, location map) must not block first paint and must fail quietly (empty state or "Activity unavailable" text), never a broken UI.

## 2. Color System

Two raw values drive the entire palette in `app/globals.css`, mapped onto shadcn's semantic token set on `:root` (no `.dark` class split — the dark values are the only values):

```css
:root {
  --gray: #ababae;
  --dark-gray: #1b1b1a;

  --background: var(--dark-gray);
  --foreground: var(--gray);

  --primary: #40a9ff; /* accent — the one saturated color on the site */
  --primary-foreground: var(--gray);

  --secondary: #1b1b1a;
  --secondary-foreground: var(--gray);

  --muted: var(--dark-gray);
  --muted-foreground: var(--gray);

  --accent: var(--dark-gray);
  --accent-foreground: var(--gray);

  --destructive: var(--gray);
  --destructive-foreground: var(--dark-gray);

  --border: var(--gray);
  --input: var(--gray);
  --ring: var(--gray);
  --card: var(--dark-gray);
  --card-foreground: var(--gray);
  --popover: var(--dark-gray);
  --popover-foreground: var(--gray);
}
```

These are re-exposed as Tailwind color utilities via `@theme inline` (`--color-background`, `--color-primary`, etc.) — always reach for the Tailwind utility (`bg-background`, `text-muted-foreground`) rather than a raw hex or `var()` in component code.

### 2.1 `--primary` (`#40a9ff`)

This is the site's single accent — a muted blue. It is **not** the oklch `--accent-signal` token described in older docs; that token does not exist in the current codebase. Current usage:

- Primary buttons (`buttonVariants` `default` variant)
- Active/hover link and nav states (`text-primary`, `hover:text-primary`)
- Availability status dot and its ping animation
- Badge `default` variant background
- The `~` breadcrumb root segment

**Usage rule:** treat `--primary` as the only saturated color allowed outside of the traffic-light dots on project cards (see §6.2) and language-bar colors pulled directly from the GitHub API. Don't introduce a second accent hue.

### 2.2 Opacity as the hierarchy tool

Nearly all secondary/structural styling is done by dimming `--muted-foreground` or `--border` rather than introducing new tokens:

| Pattern                          | Use                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| `border-muted-foreground/20`     | Default card/panel/input border (also the global `* { border-color }` default)        |
| `text-muted-foreground/85`–`/92` | De-emphasized body text (passes 4.5:1 contrast on `#1b1b1a`)                          |
| `text-muted-foreground/50`–`/70` | **Unsafe for body text** — use only for decorative/non-text elements (icons, borders) |
| `bg-card/…`, `border-border/…`   | Panel surfaces                                                                        |

Stick to opacity steps already in use in the codebase (`/20`, `/30`, `/50`, `/60`, `/70`, `/85`, `/90`, `/92`) rather than inventing new fractions.

**Contrast note:** On `#1b1b1a`, `--muted-foreground` (`#a7a7ac`) needs ≥85% opacity to clear 4.5:1 for normal-size text. Steps `/50`–`/70` fail WCAG AA for body text — reserve them for decorative elements (icons, borders, `aria-hidden` content).

### 2.3 Semantic token table

| Token                            | Value                                         | Use                                                              |
| -------------------------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| `background` / `foreground`      | `--dark-gray` / `--gray`                      | Page base                                                        |
| `card` / `card-foreground`       | `--dark-gray` / `--gray`                      | Card surfaces                                                    |
| `primary` / `primary-foreground` | `#40a9ff` / `--gray`                          | Buttons, links, active states, badges                            |
| `muted` / `muted-foreground`     | `--dark-gray` / `--gray`                      | Secondary text (main body-copy color)                            |
| `border` / `input` / `ring`      | `--gray`                                      | Structural lines, focus                                          |
| `destructive`                    | `--gray` / `--dark-gray`                      | Destructive actions (inverted contrast, not red)                 |
| `surface-raised`                 | `--gray` 12% into `--dark-gray` (`color-mix`) | Surfaces that float above the page (the AI assistant panel only) |

Note: `--muted-foreground` is used as the default body text color (`body { @apply text-muted-foreground }`), not a "secondary only" tone — most running text on the site is `muted-foreground`, with `foreground` reserved for a smaller set of headings.

## 3. Typography

**Font:** JetBrains Mono, loaded via `next/font/google` as `--font-jetbrains-mono` and mapped to `--font-sans` in `@theme` — this is the site's only typeface, used for everything (headings, body, UI chrome), not reserved for metadata. Geist Mono is also loaded (`--font-geist-mono`) but is **not wired into the Tailwind theme** and is effectively unused — don't build on it; either remove the font load or wire it up deliberately if a second mono face is actually needed.

### 3.1 Type scale (as used today — not yet formalized into reusable classes beyond `.section-heading`)

| Role                                 | Class stack (as seen in components)                                      | Notes                                                                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero name                            | `text-3xl font-bold sm:text-4xl` (`HomeView`)                            | Homepage only                                                                                                                                   |
| Section heading (`.section-heading`) | `text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl text-foreground` | Defined in `globals.css`, use for major page/section titles                                                                                     |
| Section heading (inline variant)     | `text-4xl font-bold text-foreground tracking-[-0.02em]`                  | Used directly in `HomeView` for "Experiences"/"Contributions"/"Techs" — prefer `.section-heading` for new work instead of repeating this inline |
| Card title                           | `text-base font-semibold` / `text-lg font-semibold`                      | Project card titles                                                                                                                             |
| Body / prose                         | `text-base leading-relaxed` / `prose prose-invert`                       | Markdown-rendered intro/bio                                                                                                                     |
| Small / meta                         | `text-xs` / `text-sm text-muted-foreground`                              | Dates, tags, captions                                                                                                                           |
| Tag chips                            | `text-xs lowercase` (via `Badge`)                                        | Badges render text lowercase by default                                                                                                         |

**Tracking rule:** headings ≥ `text-3xl` get `tracking-[-0.02em]` to `tracking-[-0.03em]`.

### 3.2 Line-length

Prose blocks (bio, intro) stay readable via `prose` + a `max-w-*` wrapper on their containing section — don't let Markdown content stretch full-width on large screens.

## 4. Spacing & Layout

### 4.1 Grid rhythm

- Page-level vertical rhythm: `.page-shell` applies `space-y-20` between major sections.
- Section internal padding: `px-6 py-16 sm:py-20` is the standard section wrapper (hero uses a taller `py-20 sm:py-40`; detail pages use `py-12`).
- **Page layout rule:** every public page renders inside `PageContainer` (`components/shared/page-container.tsx`), which supplies the page shell, the section padding and the column width (`size`: `2xl` posts/contact/leave a note, `3xl` detail pages, `4xl` about, `5xl` timeline/quests, `7xl` project grid; `compact` for detail pages). List pages open with `PageHeader`: a left-aligned `text-4xl font-bold tracking-[-0.02em]` h1 and an optional muted subtitle. Don't hand-write the wrapper or a centred page title. The homepage (hero + `.section-heading` sections) and detail pages (their title morphs from the card) are the exceptions.
- Card internal padding: `p-4`/`p-5` for widget-style panels; shadcn `Card` defaults (`py-6`, `px-6` via `CardHeader`/`CardContent`) for dialogs and form cards.

### 4.2 Container widths

Defined once in `globals.css` `@layer components`:

```css
.app-shell {
  @apply mx-auto w-full max-w-[90rem];
}
.page-shell {
  @apply mx-auto w-full max-w-[90rem] space-y-20;
}
```

| Context                 | Max width                                                 |
| ----------------------- | --------------------------------------------------------- |
| App shell (nav, footer) | `max-w-[90rem]` — via `.app-shell`                        |
| Page shell              | `max-w-[90rem]` with `space-y-20` — via `.page-shell`     |
| Section content         | `PageContainer` `size` (see the page layout rule in §4.1) |

### 4.3 Radius

`--radius: 0.625rem` (10px), exposed as `--radius-sm/md/lg/xl` via `@theme inline`. Components use Tailwind's derived scale directly (`rounded-md`, `rounded-lg`, `rounded-sm`) — there is **no** oversized `rounded-[1.5rem]` card treatment in the current codebase; the card uses `rounded-md`, badges use `rounded-sm`, buttons use `rounded-md`/`rounded-full` (icon size). Keep new components on this same small scale; don't introduce a larger radius.

## 5. Elevation & Surface

- **Flat** — text sections, no card, no shadow (about intro, contact copy).
- **Panel** — bordered `div` (`border border-muted-foreground/20 rounded-md p-4`/`p-5`) for widget-style blocks. Homepage widgets use `WidgetCard` (`components/shared/widget-card.tsx`: accent icon, title, optional aside on the right) rather than repeating the shell.
- **Empty states** — always `EmptyState`: the default (centred, `py-12`) for a page's main list, `variant="compact"` (one muted `text-sm` line) inside widgets and homepage sections.
- **Tags** — always `TagList` (tag icon + `Badge variant="outline"`, optional `limit` with a "+N" badge) for post tags and project technologies, on cards, detail pages and the admin.
- **Card component** — `components/ui/card.tsx`: `rounded-lg py-6 shadow-[0_18px_50px_-38px_rgba(34,34,34,0.38)] backdrop-blur-sm`, no border by default. Used for admin panels, the login form (with an added `border`).

**Texture:** a fixed, full-viewport SVG noise overlay (`body::before`, `feTurbulence`, `opacity: 0.08`) sits above everything (`z-index: 9999`, `pointer-events: none`) to add grain to the flat dark background. This is a deliberate global effect — don't add competing background textures per-page.

**View transitions:** `next.config.ts` enables `experimental.viewTransition`. `app/globals.css` disables the default root cross-fade and explicitly isolates `site-header`/`site-footer` (named via `viewTransitionName` in `top-navbar.tsx`/`footer.tsx`) so nav/footer never re-animate between pages. Named per-item transitions morph a list item into its detail page via React's `<ViewTransition>` and `<Link transitionTypes={[...]}>`: projects use `project-image-{slug}`, `project-title-{slug}`, `project-description-{slug}`, `project-tags-{slug}`; posts use `post-title-{slug}`, `post-date-{slug}`, `post-tags-{slug}`, `post-body-{slug}` (excerpt grows into the article). Text-like parts set `share="text-morph"` (see `.text-morph` in `globals.css`) so they crop instead of stretching; a part missing on one side just fades. New shared chrome should follow the same isolation pattern; new per-item transitions should use a unique, ID-suffixed `viewTransitionName`/`<ViewTransition name>`.

## 6. Component-Specific Rules

### 6.1 Hero (homepage)

- One `h1` for name; greeting line above it, Markdown intro below.
- Social row: GitHub / LinkedIn / Resume links separated by `|`, then the availability indicator — `primary` dot with a ping when available, `muted-foreground/40` solid dot when not.

### 6.2 Project Cards

- "Terminal window" preview: traffic-light dots (`bg-red-500/80`, `bg-yellow-500/80`, `bg-green-500/80`) + `org / repo` label + star count, then the project image (or summary text as fallback) in an `aspect-video` frame.
- Card container: `rounded-md border border-muted-foreground/20`, hover → `border-muted-foreground`.
- Tag chips: `Badge` `secondary` variant, capped by a `techLimit` prop (default 4).
- Named view transitions per card (`project-image-{slug}`, `project-title-{slug}`).

### 6.3 GitHub Activity Widget

- Lives in the homepage widgets grid, fed by `WidgetSection` (server component) hitting the Katib API.
- Empty/failure state collapses to a muted "no activity" panel rather than erroring.
- **Gap:** no `Skeleton` shimmer while loading — it renders once data resolves.

### 6.4 Contributions Heatmap

- `features/home/components/contributions-section.tsx` → `<GitHubContributions>` (client) wrapped in `<Suspense fallback={<GitHubContributionsFallback />}>`; data comes from a cached (`unstable_cache`, 24h) fetch in `lib/get-cached-contributions.ts`. Always keep the `Suspense` boundary when touching this section — it's how the calm-loading-state principle is enforced here.

### 6.5 Location Widget

- Live, not static: `LocationMapClient` dynamically imports a Leaflet `MapContainer` (`ssr: false`) pinned at the coordinates set in admin, or else a geocoded residence city (dark CARTO `dark_all` tiles, keyed by `NEXT_PUBLIC_CARTO_BASEMAPS_KEY`; no zoom control; the required "© OpenStreetMap contributors, © CARTO" attribution sits bottom-right in small muted text on `bg-background/70`). Without the key the map is not rendered. Falls back to a hardcoded lat/lng if there are none and geocoding fails. Keep the dynamic import — Leaflet is not SSR-safe.

### 6.6 Status Footer

- `components/layout/footer.tsx` — async server component. Left: copyright. Right: `{viewCount} views` + social icon links (GitHub/LinkedIn/email, each conditionally rendered from settings).
- View count is read from and incremented against the `setting` table (`siteViews` key) — see `PROJECT_MAP.md` §3.

### 6.7 Experiences (homepage)

- `WorkExperienceWithRail` renders collapsible per-position entries (`components/ui/work-experience.tsx`): no dot or connector line beside each position, a company name heading (no logo), and a gap between companies made of padding inside each entry.
- From `md` up, `TimelineYearRail` sits on the left: one year label and dot per start year, placed at the measured top of the position that starts that year (it follows expand/collapse). Clicking a year scrolls to that entry. It is hidden with CSS, never with a JS media query, so it does not flash on phones.
- Below `md` the rail is replaced by a small year label with a hairline above each company.

### 6.8 Quests page (trail map)

`/quests` deliberately breaks the single-centred-column pattern of the other pages: it is a trail map of quests (`features/quests/components/`).

- **Trailhead:** a wider container (`max-w-5xl`) with the `h1` and subtitle centred from `md` up; the trail starts from the centre right under them.
- **Stops (md+):** each done quest is a two-column row (`quest-entry.tsx`). The stop (photo or video, `aspect-[4/3] rounded-md`; a video uses its Cloudinary JPG frame as `poster` with `preload="none"`, so nothing loads until play) alternates left/right across the whole list; the story (date · location, title, markdown) sits opposite, always left-aligned. Columns use padding, not a grid gap, so their centres sit at exactly 25% / 75% where the trail meets them. A quest with no photo gets a dashed placeholder showing the month and year instead (hidden below `md`, where the date is already in the text).
- **Trail:** dashed, `text-muted-foreground/40`, 6px dash / 6px gap everywhere. Between rows, `trail-connector.tsx` draws an SVG cubic curve (`preserveAspectRatio="none"`, `vector-effect="non-scaling-stroke"` so dashes don't stretch); straight runs use the `TRAIL_LINE` gradient from `trail.ts` so the dash pattern matches. The trail runs through each stop (marker on the photo's top edge, line below it) and ends back in the centre at an open dot.
- **Years:** each year's heading is a small bordered chip (`h2`) sitting on the trail at the midpoint of the connector that enters that year.
- **Accent:** only the newest quest's marker is `bg-primary`; other markers are muted. No animation.
- **Below md:** one column; the trail is a straight line down the left edge (`left-3`) with a marker per quest, content indented `pl-10`, year chips on the line.
- All trail graphics are `aria-hidden`; structure is one `section` (labelled by its year chip) per year with an `ol` of `article`s.

### 6.9 AI assistant

Modeled on the shadcn AI Elements patterns (Message, Prompt Input, Sources, Suggestion), rebuilt from the existing Radix primitives rather than installed from the registry.

- **Launcher:** one floating chat button, fixed bottom-right (`right-4 bottom-4`, `sm:right-6 sm:bottom-6`, `z-50`): `size-12 rounded-full bg-primary text-background`, `MessageCircle` icon that becomes `X` while open. This is the only floating element on the site and the assistant's one use of the accent fill. It is mounted once in `app/layout.tsx` (not in the navbar), hidden on `/admin`, and the layout adds a spacer under the footer (`h-16 sm:h-20`) so it never covers the footer links.
- **Panel:** a `Popover` anchored above the button (`side="top" align="end"`), `w-[calc(100vw-2rem)] sm:w-[26rem] lg:w-[32rem]`, `h-[min(40rem,calc(100dvh-7rem))]` (`lg:` up to `48rem`), so on a desktop it is a full working window, not a thumbnail. It must read as a separate layer from the page: `bg-surface-raised` (lighter than the page), `rounded-lg`, a faint accent border (`border-primary/30`) that ties it to the blue launcher, and a deep drop shadow (`shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)]`), the one elevated shadow on the site. Inputs and suggestion buttons keep the darker page color, so they sit in it as inset wells. Header: a `size-8 rounded-full bg-primary` badge with the same `MessageCircle` mark as the launcher, the title, a "New chat" ghost icon button (only when there is a conversation) and a close button. Below it are **Ask** and **Fit check** tabs; both stay mounted so drafts survive switching.
- **Scrolling:** only the message list and the fit-check results scroll (`overflow-y-auto overscroll-contain`); the header, tabs and input stay put. Scrolling inside the panel must never move the page behind it. On a desktop the panel is non-modal, so the page still scrolls when the pointer is outside it, and a mouse wheel over the panel only ever scrolls the panel (`useContainWheel`). On phones and touch screens (`max-width: 639px` or `pointer: coarse`) the popover is `modal`: the page is locked while it is open and unlocks at the same position on close.
- **Messages:** the visitor's turn is a right-aligned bubble (`max-w-[85%] rounded-lg bg-muted-foreground/20 text-foreground`). The assistant's turn is plain Markdown on the left with no bubble, followed by an action row: a ghost Copy button and, when the answer cited pages, a collapsible "Used N sources" trigger whose list opens below the row (`FileText` icon + page title, hover `text-primary`). Errors use `text-destructive` with `role="alert"`.
- **Empty state:** a centered `MessageCircle` in a bordered circle, the title and one line on what the assistant answers from, then the suggested questions as a vertical list (`ul` labelled "Suggested questions") of full-width `outline` buttons with left-aligned, wrapping text. The empty state reads from the top: auto-scroll to the bottom only starts once there is a conversation.
- **Prompt input** (`prompt-input.tsx`, shared by both tabs): one bordered `rounded-md` box holding a borderless auto-growing textarea and a toolbar underneath. The whole box takes the focus ring. Send is a round `size-8` primary button with `ArrowUp`; while generating it becomes a round outline Stop button. The fit check uses a text "Analyze fit" button and a character count instead, and Enter does not submit there (pasted text has line breaks).
- Always show the disclosure line ("AI assistant, answers can be wrong") with a link to the contact form under the input.
- **Motion:** the popover's own fade/zoom on open and close, the chevron turn on "Used N sources", and `motion-safe:animate-pulse` on "Thinking…" / "Analyzing…" only while a request is running. Streaming text appears in place; nothing loops when idle.
- **Accessibility:** the panel is labelled by its title (`aria-labelledby`); the conversation is `role="log"` with `aria-live="polite"` and `aria-busy` while streaming; every icon button has an `aria-label`; the turns carry `sr-only` "You:" / "Assistant:" prefixes; focus moves to the input on open (Ask tab, desktop only; on touch screens it goes to the first control so the keyboard does not open uninvited) and back to the launcher on close; Esc closes; a Stop button is always available while generating; a "Scroll to latest message" button appears when the visitor has scrolled up, and new text only auto-scrolls while they are at the bottom.

### 6.10 Toasts

- One toaster, `components/ui/sonner.tsx`, mounted in `app/layout.tsx`. Import `Toaster` from there, never from `sonner` directly; `toast.success` / `toast.error` are still called from `sonner`.
- Styled like a panel: `--popover` surface, `border-muted-foreground/20` border, `rounded-md`, the site font. The tokens are passed as Sonner's own CSS variables (`--normal-bg`, `--normal-border`, `--normal-text`, `--border-radius`) set inline on the toaster, because Sonner's theme selectors outrank utility classes.
- No second hue: success shows a `CircleCheck` in `text-primary`; errors show a `CircleAlert` and a full `border-muted-foreground` border, matching the gray `destructive` token. Descriptions are `text-muted-foreground`.
- Bottom-right. When the assistant is on, the toaster is offset (`bottom: 84px`, `76px` on phones) so toasts stack above the floating chat button instead of covering it.

## 7. Accessibility Checklist (apply to every new component)

- [ ] Contrast checked against `--dark-gray` background for any new color — `--primary` (`#40a9ff`) on `--dark-gray` should be re-measured before reuse in a new context; don't assume it clears body-text contrast.
- [ ] Live/async widgets (GitHub activity, contributions, location map) have a calm failure or loading state, never a blank crash
- [ ] Interactive elements keyboard-reachable with a visible focus ring (`focus-visible:ring-ring/50` is already baked into `button`/`input`/`badge` — don't strip it with a custom `className`)
- [ ] Images have meaningful `alt`; decorative images use `alt=""`
- [ ] Status/footer information isn't conveyed by color alone — pair dots/icons with text
- [ ] New `Skeleton` states added for GitHub Activity Widget and Latest Posts Widget — **not yet implemented, still open**

## 8. What We're Explicitly Not Building

No theme/accent picker, no per-accent-color picker UI, no user-facing "background effect" toggle, and **no light/dark toggle** — the site locks to a single fixed dark theme with zero visitor-controlled visual variables. Also out of scope unless explicitly requested: a novelty click counter, a webring and a `/pics` gallery.
