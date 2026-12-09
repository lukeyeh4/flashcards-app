# Design

Source of truth for visual design. **Editing rule:** keep entries short — rules, values, and where they live. No prose, no rationale unless it prevents a mistake.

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
| Legacy button / panel (`ui.ts`) | `rounded-lg` / `rounded-xl` | 1px `neutral-300` | — | only on pages not yet restyled (see below); don't use in new work |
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
- `src/components/FlashcardSettingsDialog.tsx`: flashcard settings; apply instantly, no Save. Same fields on the Settings page; one saved copy in `src/settings/flashcardSettings.tsx`.
- `src/components/XIcon.tsx`: `XIcon`, `CloseButton` — every X in the app.
- `src/components/SetupPanel.tsx`: shared frame; `StartPanel.tsx`: flashcard options (+ Cards filter shared with the test). `Segmented.tsx`: shared segmented control. Methods menu list: `src/study/methods.ts`.
- `src/components/DeckList.tsx`: ruled deck rows (Tests); `meta` + `action` props.
- `src/components/DeckGrid.tsx`: Decks page boxes (folders + decks). Folders: `folders`, `decksUnder`, `folderPath` in `src/data/sample.ts`. `SearchField.tsx`: every search input. Study/test a deck or folder: `studySet()` in `sample.ts` (routes `/decks/folder/:id/study|test`). Box menu + dialogs: `src/components/ItemActions.tsx`; edits in `sample.ts` call `useDataVersion()` subscribers.
- Saved results: `src/study/testResults.tsx`.
- `src/components/CardList.tsx`: every list of cards uses it (`hideBacks`). No ad-hoc card rows or tables.
- `src/components/StarButton.tsx`: star toggle; shared starred set in `src/study/starred.tsx`. Stars (not flags) everywhere.
- `src/components/SettingsCog.tsx`: icon button pattern.
- `src/components/Select.tsx`: custom select; no native `<select>`. Menus flip up on their own when there's no room below.
- `src/components/DeckTreePicker.tsx`: collapsible tree, tri-state checkboxes, search.

## Not yet restyled
- Settings (`/settings`), Card editor (`/decks/:id/cards/new`), Stats (`Placeholder`), the study page's empty-deck message: still legacy rounded `ui.ts` styles.
- Design exploration pages (not linked): `/design/buttons`, `/design/menus`.
