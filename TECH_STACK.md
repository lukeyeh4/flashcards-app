# Tech Stack

## Decisions
- **Platform**: web app first (installable as a PWA). Desktop wrapper possible later.
- **Data**: local only. No accounts, no server.
- **Language/framework**: TypeScript + React.
- **Audience**: personal tool (just me). No auth, hosting, or multi-user concerns.

## Approach
Local-first web app: all data lives on the device and the app works fully offline. Keep the data layer isolated so sync could be added later without rewriting the core, but don't build for it now.

## Frontend
- **TypeScript**: type safety across the app.
- **React** + **Vite**: UI framework and fast dev/build tooling.
- **Tailwind CSS**: styling, with CSS variables for user themes.
- **Zustand**: lightweight app state (settings, active session).
- **React Router**: navigation between decks, study, tests, and settings.
- **TipTap** (or similar): rich-text card editor (formatting, images, code).

## Data & storage
- **IndexedDB via Dexie**: local database for decks, cards, review logs, and settings.
- **Review log as the source of truth**: every answer is recorded, so stats and future scheduling can be recomputed.
- Import/export in JSON and CSV.

## Spaced repetition (later)
- **ts-fsrs**: FSRS scheduling algorithm (what modern Anki uses), with SM-2 as an optional fallback.
- **sql.js** + **JSZip**: read Anki `.apkg` files (a zipped SQLite database plus media) for import.

## Testing & quality
- **Vitest**: unit tests (scheduling, test generation, grading).
- **Playwright**: end-to-end tests for study and test flows.
- **ESLint** + **Prettier**: linting and formatting.

## Possible later additions
- **PWA** (service worker) for installable offline use.
- **Tauri**: desktop app wrapping the same frontend.
- **Sync**: only if needed later (e.g. a file-based sync or a small self-hosted service). Not planned.
