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
- **React Router 7**: navigation. Sidebar pages sit inside `AppLayout`; study and test pages are full-screen.
- **State**: React context + `localStorage` (flashcard settings, stars, test results). Zustand isn't needed so far.
- **Data**: sample data in `src/data/sample.ts`, with in-memory edits and a small change signal (`useDataVersion`). Stand-in for Dexie.
- **Theme**: plain CSS layered over Tailwind markup (`src/theme/*.css`: palette/hooks, handwriting + materials, structure), toggled by classes on `<html>`. Fonts: Fraunces, Inter, Caveat (Google Fonts). See DESIGN.md › How it's built.
- **Browser features**: native `<dialog>` for dialogs, Popover API (top layer) for menus.

## Commands
- `npm run dev`: dev server.
- `npm run typecheck`: `tsc --noEmit`.
- `npm run build`: type-check, then build.
- No Prettier config: don't run Prettier (it reformats whole files).

## Planned
- **IndexedDB via Dexie**: local database for decks, cards, review logs, and settings. Replaces `sample.ts`.
- **Review log as the source of truth**: every answer is recorded, so stats and future scheduling can be recomputed.
- **TipTap** (or similar): rich-text card editor (formatting, images, code).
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
