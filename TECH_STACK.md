# Tech Stack

## Decisions
- **Platform**: web app first (installable as a PWA). Desktop wrapper possible later.
- **Data**: local only. No accounts, no server.
- **Language/framework**: TypeScript + React.
- **Audience**: personal tool (just me). No auth, hosting, or multi-user concerns.

## Approach
Local-first web app: all data lives on the device and the app works fully offline. Keep the data layer isolated so sync could be added later without rewriting the core, but don't build for it now.

## In use
- **TypeScript 7**, **React 19**, **Vite 8**.
- **Tailwind CSS 4** (`@tailwindcss/vite`): styling. Uses v4 features (`starting:`, `open:`, `transition-discrete`, `!` suffix).
- **React Router 7**: navigation. Top-bar pages sit inside `AppLayout`; study and test pages are full-screen.
- **State**: React context + `localStorage` (flashcard settings, stars, test results). Zustand isn't needed so far.
- **Data**: **Dexie** (IndexedDB), `src/data/db.ts`: decks, folders, cards, reviews (the answer log; card status is derived from it). `src/data/sample.ts` holds in-memory copies, filled by `loadData()` before the app renders (`main.tsx` → `root.tsx`), read synchronously, written through on every edit; `useDataVersion` re-renders after changes. First run starts empty; `navigator.storage.persist()` is requested at startup; `removeSampleData()` deletes sample data from earlier builds once.
- **Theme**: plain CSS layered over Tailwind markup (`src/theme/*.css`: palette/hooks, handwriting + materials, structure), toggled by classes on `<html>`. Fonts: Fraunces, Inter, Caveat (Google Fonts). See DESIGN.md › How it's built.
- **TipTap 3** (`@tiptap/react`, `starter-kit`; headings, blockquote, rule, link off): card editor, lazy-loaded with the card dialog (own chunk, ~130 KB gz). Cards keep plain `front`/`back` text; `frontHtml`/`backHtml` only when a side has formatting. `vite.config.ts` pre-bundles TipTap with React (else dev can load two Reacts; restart the dev server after changing it).
- **dnd-kit** (`@dnd-kit/core`, `sortable`, `modifiers`, `utilities`): Timeline test questions' drag-and-drop (mouse, touch with a short hold, keyboard: Space/Enter to pick up, arrows, Space/Enter to drop; screen-reader announcements).
- **Claude API** (`@anthropic-ai/sdk` + `zod`): AI wrong answers in practice tests, Claude Haiku 5.5 (`claude-haiku-5-5`, effort low, structured JSON output, batches of 4 sent in parallel). Called from the browser with the user's own key (localStorage `anthropic-api-key`, not in backups; `dangerouslyAllowBrowser`, so not for a hosted multi-user build without a server). `src/data/aiChoices.ts` (cache in Dexie v2 `choices`, keyed `cardId:side`, re-asked when the card changes; checks replies), `src/data/aiRequest.ts` (SDK call, lazy-loaded). Any failure → deck answers.
- **Card dates**: optional `date` string on cards (not indexed, no Dexie version bump); `src/data/dates.ts` parses years, months and spans into a sort key (`parseDate`) and finds the first date written in card text for Import (`findDate`).
- **Browser features**: native `<dialog>` for dialogs, Popover API (top layer) for menus.

## Commands
- `npm run dev`: dev server.
- `npm run typecheck`: `tsc --noEmit`.
- `npm run build`: type-check, then build.
- No Prettier config: don't run Prettier (it reformats whole files).

## Hosting
- **GitHub Pages**, public repo `lukeyeh4/flashcards-app`: `.github/workflows/pages.yml` builds and publishes every push to `main` (404.html = index.html so deep links load). Builds use base `/flashcards-app/` (`vite.config.ts`; the router reads `BASE_URL`); `npm run dev` stays at `/`.
- **Security**: production adds a Content-Security-Policy `<meta>` (`vite.config.ts`): scripts from the site only (+ the inline theme script by hash; update nothing by hand, it's computed at build), connections only to the site and `api.anthropic.com`. Repo: secret scanning + push protection, Dependabot, `main` can't be force-pushed or deleted. Never commit keys (`.gitignore` covers `.env*`, `key.txt`, `*.pem`).

## Planned
- Move settings, stars, test results and study time from localStorage into Dexie.
- Export in JSON and CSV (import is built).

## Spaced repetition (later)
- **ts-fsrs**: FSRS scheduling algorithm (what modern Anki uses), with SM-2 as an optional fallback.
- **sql.js** + **JSZip**: read Anki `.apkg` files (a zipped SQLite database plus media) for import.

## Testing & quality
- **Playwright**: end-to-end checks of each flow, run as scripts against the dev server (not in the repo yet).
- Planned: **Vitest** for unit tests (scheduling, test generation, grading), **ESLint**.

## Possible later additions
- **PWA** (service worker) for installable offline use.
- **Tauri**: desktop app wrapping the same frontend.
- **Sync**: only if needed later (e.g. a file-based sync or a small self-hosted service). Not planned.
