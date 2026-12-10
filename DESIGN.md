# Design

Source of truth for visual design. **Editing rule:** keep entries short — rules, values, and where they live. No prose, no rationale unless it prevents a mistake.

## Aesthetic directions
The current look is a wireframe. Candidate directions (each = a theme layer over the same layout: tokens, font, radius, shadows, one signature detail):
1. **Stationery / study desk:** paper off-white, warm greys, navy ink, highlighter yellow + red-pen accents; serif headings + Inter UI; ruled card faces, paper shadows; highlighter on active nav, pencil-underline progress. Built on branch `aesthetic-stationery` (§ Stationery theme).
2. **Editorial / Swiss:** black/white + one loud accent (orange or cobalt) on the primary only; big tight display headings, oversized stat numbers; no shadows, 2px rules. Closest to current rules.
3. **Soft modern app:** cool off-white, saturated violet/blue + tinted fills, green/red grading; rounded geometric sans; 12–16px radius, layered soft shadows, springy motion; streak/celebration moments. Drops square corners.
4. **Retro terminal / keyboard:** dark-first, phosphor green or amber (cream light mode); monospace throughout; chunky keycaps, dotted dividers; shortcut hints everywhere, blinking cursor in empty states.

Recommended: 1 or 2 (or 2's structure + 1's paper and serif).

## Principles
- Minimal first: start bare, add elements only when needed.
- Content over chrome: the flashcard shows only its side's text.
- One primary (dark) action per view.
- Square corners everywhere; the flashcard is the only rounded element.
- No placeholders: real data or nothing. Unbuilt menu items say "Soon".
- One X icon (`XIcon`), never ✕/× text. Stars, not flags.
- Every control is a real `<button>`/`<a>`, keyboard-usable, ≥44px tall (exception: 32px keycaps in the study header, toolbars, dialog footers).
- Respect `prefers-reduced-motion`.

## Palette (Tailwind `neutral`; no accent yet)
| Role | Token | Hex |
|---|---|---|
| Text | `neutral-900` | #171717 |
| Text, secondary | `neutral-600` | #525252 |
| Primary action | `neutral-800` | #262626 |
| Border | `neutral-300` | #D4D4D4 |
| Divider | `neutral-200` | #E5E5E5 |
| Hover / selected | `neutral-100` | #F5F5F5 |
| Surface | `white` | #FFFFFF |
| Focus-page background | `neutral-50` | #FAFAFA |

## Type
- Font: Inter, falls back to system sans.
- Page title: `text-3xl font-bold`. Study heading: `font-semibold`.
- Flashcard text: `text-3xl sm:text-4xl font-medium`, centered.
- Eyebrow label: `text-xs font-semibold uppercase tracking-wide neutral-600`.

## Shape
| Element | Radius | Border | Shadow |
|---|---|---|---|
| Legacy button / panel (`ui.ts`) | `rounded-lg` / `rounded-xl`; only on pages not yet restyled (see below), not for new work | 1px `neutral-300` | — |
| Flashcard | `rounded-2xl` | 1px `neutral-300` | `shadow-sm` |
| Menu button (keycap) | square | 1px `neutral-300`, 2px bottom; hover/open `neutral-400`; open: 1px bottom, `neutral-50` fill; no caret | — |
| Menu (ruled list) | square; top-layer popover: floats over dialogs/boxes (never clipped or scrolled), 4px from trigger, flips up when no room | 1px `neutral-300` | — |
| Menu label | square, `neutral-50` fill | 1px `neutral-200` bottom | — |
| Menu item | square, `text-[13px]`, hover `neutral-50` | 1px `neutral-200` bottom (none on last) | — |
| Dialog | square, `max-w-lg (settings: max-w-sm)` | 1px `neutral-300`; sections split by 1px `neutral-200` | — |
| Icon button | keycap, square 32×32, 18px icon, 1.75 stroke | as keycap; press: 1px bottom + 1px down | — |
| Switch | square 36×20, knob 14px; on: neutral-800 fill | knob springs across, 300ms overshoot | — |
| Settings row | label left, control right; min-h-12, 1px neutral-200 rule; no subtext | — | — |
| Star | 20px icon, 36px hit area, each face's top-right (8px inset), turns with the flip; off: `neutral-300` outline, hover `neutral-500`; on: `neutral-700` fill | pops 0.6→1, 350ms overshoot, on starring | — |
| Page actions | keycaps h-11 at the title's right: secondary, then primary, then `⋯` menu (`align="end"`) | — | — |
| Stat strip | joined square cells, 1px `neutral-300`; eyebrow label, `text-2xl font-semibold` real value; no placeholders | — | — |
| Toolbar | h-8: square search input + keycaps; toggles use the pressed keycap look | — | — |
| Sidebar | `neutral-50`, right rule; class switcher = full-width 44px keycap + ruled menu; links 44px square rows, current = `neutral-100` + 2px dark bar (left; bottom on phones, where links become a scrolling top row). No tags, no rounded pills | hover `neutral-100` | — |
| Deck list | Tests: ruled rows like Card list, `px-4 py-3`: name `font-medium` (→ deck page) over `N cards · studied …` `neutral-600`; quiet h-8 Study keycap right. No tiles, tags or per-row primaries | row hover `neutral-50` | — |
| Home | title + search (decks, folders, cards; results replace the page). Continue box: most recent deck, bar, Resume = the one primary (+ New deck if nothing studied). Overview: stat strip Cards / New / Learning / Known (all decks; 2×2 on phones). Recent decks: 3 deck boxes with their folder above, “All decks” link. No placeholders, no Import/New deck (they live on Decks) | — | — |
| Deck grid | Decks page: square boxes, `sm:2 xl:3` cols, folders first. Deck box: name `text-lg font-semibold`, counts, known/learning/new bar (`h-1.5`, dark/mid/empty), `neutral-50` strip with Study keycap + quiet Test. Folder box: square 12px tab on the top-left edge (96px wide, joins the box, darkens with it on hover), `neutral-50` fill, folder icon, `N decks · N cards`, combined bar, `neutral-100` strip with Study + Test (whole folder, subfolders included). No contents list. Grid `gap-y-7 pt-3` for tabs. Folder page `/decks/folder/:id`, breadcrumb `Decks / …` (deck pages too) | box border `neutral-400` on hover | — |
| Box menu | 32px hamburger (3 lines, square caps) in each box's top-right (8px in); `opacity-35`, full on box hover/focus/open. Deck: Rename… / Move to… / Duplicate / Delete…; folder: Rename… / Move to… / New deck here… / Delete…. Dialogs `max-w-md`, primary = Save / Move / Delete (off until something changes). Deleting a folder moves its contents up; a folder can't move into itself | opacity 150ms | — |
| Search field | `SearchField`: 32px square, magnifier, own X clear (browser's hidden). Decks: searches names in the current folder and below; results show their folder above the name | — | — |
| New deck / folder | `NewItemDialog`. Decks header: Import, New folder (quiet), + New deck (primary); phones: title above, buttons in a row. Modal `max-w-md`: Name (44px input, focused) + Folder / Inside Select (defaults to the current folder; paths joined with ` / `); footer Cancel + Create deck/folder (primary, off while name blank); Enter submits; opens what was made. Empty: deck “No cards yet”, folder “Empty”; no progress bar without cards | Modal | — |
| X / close | one icon (`XIcon`: 24-box, 2.5 stroke, square caps); never ✕/× text. Close button: 32px square, top right of panel/dialog headers, `neutral-600`, hover `neutral-100` fill | — | — |
| Tests page | title; "Decks" = DeckList (meta: best score · last taken, action: Take test); "Recent results" = ruled rows (deck or folder over time-ago, score right, `font-semibold`). No primary | — | — |
| Stats page | title; Time studied: strip Today / This week / All time (`25m`, `1.5h`) over a calendar: one square per day (rows Mon–Sun, weeks across, today right), ~22px squares, gap 4px, as many weeks as fit (8–53); shades `neutral-100`/`300`/`400`/`600`/`900` = 0 / ≤15m / ≤30m / ≤60m / 1h+; days are buttons (one tab stop; ↑↓ day, ←→ week): today 2px `neutral-400` outline, selected 2px `neutral-900`; click opens day details under the grid (date + total + `CloseButton`; Cards / Got it / Missed strip; `neutral-50` labels Decks (name │ share bar │ time) and Tests (name │ score); “No study this day.”); month name over the week holding the 1st; Mon/Wed/Fri labels; legend `0m ■■■■■ 1h+` right; day + time in tooltip. Old chart (`TimeChart`) kept as a dev variant. Progress: ring (160px, 4-unit stroke, butt caps; known/learning/new = `neutral-800`/`400`/`200`), `known / total` inside, ruled legend right; Decks: ruled rows, name │ bar `h-2` │ `known / total`. No subtext, no primary | — | — |
| Settings page | Title + `SearchField` “Search settings” (`/` focuses; filters rows by label/keywords, hides empty sections, “No settings match …”). md+: sticky section menu (11rem; 40px square rows, current = `neutral-100` + 2px left bar; scroll-spy, last section at page bottom) beside a `max-w-[42rem]` column; phones: no menu. Boxed sections, each with a quiet Reset keycap (off at defaults): Appearance (Theme Light/Dark/System; placeholders Accent colour, Font, Density, Deck style = muted label + “Soon” tag + `inert` control at 40% opacity), Studying (Show first, Shuffle cards, Auto-flip Off/3s/5s/10s, Card text size S/M/L), Practice tests (Questions show, Number of questions = setup defaults), Accessibility (Read cards aloud if supported, Reduce motion = `html.reduce-motion`), Keyboard shortcuts (`neutral-50` group labels; `kbd` keycaps), Data (Download / Choose file… / Clear… confirm). Segmented for choices, Switch for on/off. Session-only options (Repeat missed, Flip animation) stay in the study cog. No subtext, no primary | — | — |
| Practice test | bare header (deck or folder · Practice test, answered count, close X); joined 32px question squares (answered `neutral-100`, current 2px bottom); question panel: eyebrow + prompt `text-xl font-medium`, choices as ruled radio rows with square A–D keys (selected: dark key + `neutral-100` row); footer Previous / Next, Submit = primary on last. Result panel like Session summary | — | — |
| Start panel | `SetupPanel` frame before any session: square `max-w-lg`; title (+ X if the page header has none); option rows (label left, control right); footer: optional left action, count, Start (primary, focused). Flashcards: Cards / Front / Shuffle + More options. Practice test: Cards / Prompt (Term/Definition) / Questions (5/10/All). Study/Take test link straight here | enters like a card | — |
| Card list | each card its own square box (1px `neutral-300`, gap-2): term `font-medium` │ 1px `neutral-200` divider │ definition `neutral-700` (2:3; stacked on phone); star toggle top right. No checkboxes, no group headings. Hide definitions → definitions blurred 6px; hover/focus peeks, click keeps shown | blur 150ms | — |
| Session summary | dialog-style panel, square, `max-w-lg`: header title; score `text-4xl font-semibold` + time; footer (`neutral-50`) holds keycap actions, Restart = primary. No %. Missed cards in a dialog | enters like a card | — |
| Grade buttons | keycap h-11 w-32, `font-normal neutral-600`, icon + label (`XIcon` Missed / ✓ Got it), centered 24px under card; 40% opacity until flipped | press: 1px down | — |
| Select | keycap trigger, full width, `font-normal`, no caret; min 32px, grows to fit wrapped text; equal height across a row | ruled-list menu, `menuitemradio`, ✓ on current | — |
| Segmented filter | square, joined (`-ml-px`) | 1px `neutral-300`; selected: 2px bottom `neutral-400`, `neutral-100` fill | — |
| Tree row | square, indent 20px/level, `text-sm` | 1px `neutral-200` bottom | — |
| Primary keycap | square, `neutral-800` fill, white text | 1px `neutral-900`, 2px bottom | — |

## Motion
- Pages (`AppLayout`): entrance by depth (sidebar sections = 1, each folder +1, deck +1). Deeper: fade + in from 40px right; back up: from 40px left (240ms `ease-out`); same level (sidebar): fade + 6px rise, 180ms. Old page swaps out at once. Keyframes `page-*` in `src/index.css`. Off under reduced motion.
- Menus: fade + 4px slide away from the trigger (down, or up when flipped), 150ms `ease-out`, in and out. Off under reduced motion.
- Box hover: border (and folder tab) → `neutral-400`; box menu button fades in, 150ms.
- Next card: graded card slides off (Got it → right, Missed → left; 40%, ±4°, fade, 300ms ease-in); next fades/scales in 0.97→1, 250ms. Keyframes in `src/index.css`.
- Tree expand arrow: rotates 90°, 150ms.
- Icon buttons ("bouncy"): hover/focus rotates icon 90°, 500ms `cubic-bezier(0.34,1.56,0.64,1)` (overshoot); press scales icon to 0.9.
- Dialogs: fade + scale 0.98→1, 150ms `ease-out`. Backdrop: radial vignette, clear center → `black/20%` edges. CSS in `src/index.css` (`dialog.modal`).

## Sizing
- Flashcard: 3:2 aspect, max width 672px (`max-w-2xl`); grows taller only if text overflows.
- Buttons: `h-11` default; keycap menu buttons `h-8`, `text-sm font-medium`.

## Components
- `src/components/ui.ts`: legacy rounded classes (`btnPrimary`, `btnSecondary`, `card`); only `eyebrow` is current. Don't use the rest in new work.
- `src/components/Dropdown.tsx`: menu button; `menuItemClass`, `menuLabelClass`, `keycapClass`.
- `src/components/CustomSessionDialog.tsx`: custom session (Modal + DeckTreePicker); preselects the decks being studied.
- `src/components/Modal.tsx`: shared dialog shell (title, X, Esc/backdrop close). Every dialog uses it.
- `src/components/FlashcardSettingsDialog.tsx`: study cog (Front, Shuffle, Repeat missed, Flip animation); apply instantly, no Save. One saved copy of all study settings (cog + Settings page: text size, auto-flip, read aloud, test defaults, reduce motion) in `src/settings/flashcardSettings.tsx`.
- `src/components/XIcon.tsx`: `XIcon`, `CloseButton` — every X in the app.
- `src/components/SetupPanel.tsx`: shared frame; `StartPanel.tsx`: flashcard options (+ Cards filter shared with the test). `Segmented.tsx`: shared segmented control. Methods menu list: `src/study/methods.ts`.
- `src/components/TimeChart.tsx`: Stats time chart (week/month/year, ‹ ›). All Time studied designs (calendar in use): `TimeStudiedOptions.tsx`.
- `src/dev/variants.tsx`: dev-only `<Variant id label options>` to try designs in place. Alt+V = pick mode (click a section, choose); floating Variants panel sets combinations; saved in localStorage. Production renders the first option. Fuchsia = dev tooling only. No nesting. Panel button shows on every page in dev; same id may appear more than once (ref-counted).
- `src/components/DeckList.tsx`: ruled deck rows (Tests); `meta` + `action` props.
- `src/components/DeckGrid.tsx`: Decks page boxes (folders + decks). Dev variant `decks.layout` (Home + Decks): Boxes (in use) and three simpler boxes at the same size (`min-h-48`, name `text-lg font-semibold` + count, one Study keycap, no folder icon, no known/learning/new text): A · Clean (bar `h-1.5` + Study on one row; folders = stacked edge, 6px offset `neutral-300`), B · Flush bar (Study + Test, bar `h-1` as the bottom edge; folders = tab + `neutral-50`), C · Split (name on top; bar `h-1` divides it from a `neutral-50` band with count + Study; folders = “FOLDER” eyebrow, `neutral-100` band). Clean surface experiments (`surfaces` in DeckGrid): A1 Keycap edge (4px bottom, presses), A2 Raised (hard `neutral-800` 4px offset shadow, lifts/lands), A3 Bevel (inset white/`neutral-300` edges, white→`neutral-100`), A4 Soft lift (blurred shadow, rises 4px), A5 3D tilt (perspective tilt ≤7° toward cursor). Folders keep a stacked edge in each; motion off under reduced motion. Real-flashcard explorations: F1 Index card (5:3 ruled card, `rounded-md`, name above a 2px header line, count on the first rule, bar + Study at the foot; pile of 0–3 cards behind, angles fixed per id, fans out + top card lifts on hover; folders = tabbed divider card, tab says “N decks”), F2 same in classic stock (paper #fffdf7, red header #e7a3a3, blue rules #cddff0, manila dividers #efe3c4; only place with colour), F3 Flip card (study flashcard look, `rounded-2xl` `shadow-sm`; front = name only, hover/focus flips to count, bar, Study / Test). F4 Flashcard (F3 look + F1 motion): 5:3 `rounded-2xl` `shadow-sm` card, name `text-xl sm:text-2xl font-medium` centred (balanced wrap), count `neutral-500` + Study at the foot, no progress bar; pile behind (decks 0–3 by size, folders always 3); hover lifts the card 4px and fans the pile. No flip, no tab; folders = `neutral-50` card. F5 Click to study / F6 Dog-ear (F4 with the chrome folded in): name only (no count; pile height hints at size), ⋯ menu (`ItemMenu icon="more" hidden`) invisible until hover/focus (faint on touch), right-click opens it at the pointer (`Dropdown openAt`). F5: deck click = Study, folder click = open; menu adds Open deck / Study folder. F6: card click = open; bottom-right dog-ear (28px, 44px on hover, no icon; top card clipped along the fold so the pile shows) = Study; menu adds Study.
- Saved results: `src/study/testResults.tsx`. Study time: `src/study/studyTime.ts` (`useStudyTimer(running, setId)` in Study + PracticeTest; `recordReview` on grading; seconds per day, plus per-day seconds per deck/folder and got/missed in `study-days`).
- `src/components/CardList.tsx`: every list of cards uses it (`hideBacks`). No ad-hoc card rows or tables.
- `src/components/StarButton.tsx`: star toggle; shared starred set in `src/study/starred.tsx`. Stars (not flags) everywhere.
- `src/components/SettingsCog.tsx`: icon button pattern.
- `src/components/Select.tsx`: custom select; no native `<select>`. Menus flip up on their own when there's no room below.
- `src/components/DeckTreePicker.tsx`: collapsible tree, tri-state checkboxes, search.

## Structure (how surfaces are built)
Sitewide switch `theme.structure` in `src/theme/ThemeLayers.tsx` (dev: Variants panel “Structure”; production: first option). CSS only, over the same markup; files `src/theme/structure-*.css`. A “box” = a bordered block that isn't rounded, `absolute`/`fixed` or dev UI. Hooks: `.segmented` (Segmented root), `.row` (label/control rows in Settings and start panels), `.bg-ink` (primary keys are excluded from key restyles).
- **1 · Sheets** (`structure-sheets`, default): boxes → paper sheets (no outline, 14px radius, soft shadow); inner rules faint and inset 20px (cells with a left rule inset top/bottom); tinted bands inside boxes/dialogs go transparent. Keys: hairline + 10px radius. Segmented: tray with a raised white chosen sheet (highlighter underline). Fields 10px. Switch, progress fully round. Dialogs/menus: rounded, deep shadow.
- **2 · Notebook** (`structure-notebook`): the content area (`.desk > main`) is a ruled page (2rem blue rules, red margin line at 2.25rem / 3.5rem md). Boxes dissolve (no outline, fill, side padding); inner rules hidden. `.row` labels get dotted leaders. Buttons = words circled in pencil (1.5px pill); primary stays an ink pill; chosen choice circled in ink, tilted −1.5°. Fields = a line to write on. Deck cards, folders, study card, dialogs stay objects (dialogs: loose note, 6px).
- **3 · Soft 3D** (`structure-soft`): clay surfaces lit top-left (`--soft-raised`: light up-left, shadow down-right), 22px radius, no outlines. Keys raised, press in (sunken + 1px). Primary: ink gradient with glow. Sunken: Segmented trays, fields, Switch track, progress groove (glossy raised fill). Home overview cells = separate raised tiles. Progress ring on a raised dial. Current nav item = raised pill. 3D: deck grid has perspective; cards tilt (rotateX 7°, rotateY −6°, +14px) on hover/focus; study card leans back (rotateX 6°). Reduce motion: no tilt.
- **Boxes (before)**: the straight-bordered boxes.

## Rustic layers (on top of Stationery)
Three switchable layers, each a class on `<html>` set by `src/theme/ThemeLayers.tsx` (dev: Variants panel “Rustic · …”; production: Handwriting + Materials on, Imperfect edges off). Styles in `src/theme/rustic.css`.
- **Imperfect edges** (`rustic-edges`): boxes (`.border` blocks, not rounded) hide their straight border and draw a hand-drawn outline in `::after` — vector SVG, 9-slice `border-image` (18px corners, `round` repeat: the wobble tiles at a fixed size, so long and short edges stay equally scribbly; corners overshoot; faint second stroke). Two shapes alternate, darker on hover/focus. Smooth at any zoom. Regenerate with `scripts/rustic-outlines.py`; never `stretch` (long edges go straight). No SVG filters (they break up when zoomed out). Row/cell rules: one wavy frame SVG at `border-image-width: 2` (= 2× each side's own width), so responsive borders (`sm:border-l`) work. Keycaps/fields/chips: uneven radius only. Deck cards rotate −0.9° / 0.7° / −0.35°, square up on hover/focus; study card −0.6°. No tilts with reduce motion. SVG data URIs need `width`/`height` or they scale to the box before slicing.
- **Handwriting** (`rustic-hand`): Caveat (`--font-hand`). Small uppercase labels → handwritten ink notes. Definition side of the study card handwritten in ink (`font-size-adjust`, so Card text size still applies); answers over 120 characters (`long-text` hook, Study.tsx) stay printed; term stays Fraunces. Pen squiggle under page titles in the app layout.
- **Materials** (`rustic-materials`): desk = lamp vignette + paper fibres; kraft sidebar (`.sidebar` hook) with shadow; speckled ink-stamp primary buttons (`.bg-ink`); Home's Continue note taped and slightly rotated.
- Don't use `color-mix()` with `var(--color-neutral-*)` in theme files: the build inlines the default palette there. Use plain vars or hex.

## Import dialog
- `src/components/ImportDialog.tsx` (Decks / folder page Import; deck page ⋯ › Import cards… adds to that deck). Parsing in `src/data/importCards.ts`.
- `max-w-2xl` Modal: Cards label + Choose file… keycap (file name beside it), mono textarea (paste or drop), then once there's text: Separator Segmented (Auto · detected / Tab / Comma / Semicolon / Dash) + Swap sides Switch, ruled preview box (`neutral-50` head: “N cards”, “N lines skipped”; first 5 rows term | definition, truncated; “and N more”). New deck: Deck name (prefilled from file name) + Folder Select (current folder). Footer: Cancel, primary “Import N cards” (off until cards + name). Errors in `text-missed`, `role=alert`.
- Accepts .txt/.csv/.tsv/.json and Anki “Notes in Plain Text”; .apkg explains how to export instead. Header rows (Term,Definition) and HTML are dropped. Opens the deck after import.

## Not yet restyled
- Card editor (`/decks/:id/cards/new`), the study page's empty-deck message: still legacy rounded `ui.ts` styles.
- Design exploration pages (not linked): `/design/buttons`, `/design/menus`, `/design/time` (Time studied options).

## Dark mode
- `html.dark` (Settings › Theme; System follows `prefers-color-scheme` live) redefines `--color-white` and `--color-neutral-50…950` in `src/index.css`; every neutral/white utility flips, so dark keycaps turn light. Use palette tokens, not raw hex (DeckGrid uses `var(--color-…)`).
- `index.html` applies the saved theme before first paint.

## Stationery theme (branch `aesthetic-stationery`)
Theme layer only: layout, features and component structure unchanged.
- **Files:** tokens + hook classes in `src/theme/stationery.css` (imported by `src/index.css`; drop the import → wireframe). Fonts linked in `index.html`.
- **Semantic tokens** (in `index.css` `@theme`, wireframe defaults; theme overrides on `:root` / `:root.dark`): `ink` / `ink-hover` / `ink-edge` (primary keycap, Switch on, chosen choice in tests), `known`, `learning`, `track` (progress bars, ring, calendar, time chart), `missed`, `got` (grade icons), `font-display`. Use these, not raw neutrals, for those roles.
- **Palette:** card stock `#fffdf8`, desk `#f4eee2` + grain, warm greys, text `#221f1a`, navy ink `#24395f`, highlighter `#fbe27c` / learning `#f2cf4a`, red pen `#b8432f`, green pen `#2f6b4b`, rules `#d3e1f0`, header line `#e6a1a1`, manila `#f1e2ba`. Dark = night desk (warm charcoal, light-blue ink, dim highlighter).
- **Type:** Fraunces for h1/h2, deck/folder names, card text, ring number (`font-display`); Inter for UI.
- **Hooks:** `desk` (app + study/test background), `sheet` (paper shadow on boxes, study card), `manila` / `manila-dark` (folders, their tabs, strips, piles), `ruled` (study card: red header + blue rules; `ruled-blank` = term side, header only), `ruled-top` (deck cards), `nav-active` + `nav-label` (sidebar, Settings menu: highlighter instead of fill/bar), `seg-on` (chosen Segmented = highlighter), `pencil` (progress: dotted baseline, hatched strokes), `marker` (inline highlighter).
- **Decks & folders:** default layout `S · Stationery` (first `decks.layout` option): decks = F6 dog-ear cards (`ruled-top`), folders = `ManilaFolder` (back panel + tab, up to 3 deck sheets peeking (slide up on hover), front panel with the name in `font-display`; click opens, ⋯ / right-click = Study folder + actions). Names keep “1–3” and “ ·” together (`keepRanges`).
- Unlayered CSS beats Tailwind utilities: hook classes may override `bg-*`/`border-*`; keep them in the theme file.
