# Design

Source of truth for visual design. **Editing rule:** keep entries short: rules, values, and where they live. No prose; rationale only when it prevents a mistake.

## The look
A study desk: warm paper sheets on a lamp-lit desk, navy ink, a yellow highlighter, a red pen. Index cards are the one physical object (study card, deck cards); folders are manila. Serif headings, handwritten labels, Inter for everything you operate.

## Principles
- Content over chrome: a flashcard shows only its side's text. No subtext under rows or options.
- One primary (ink) action per view.
- No placeholders: real data or nothing. Unbuilt items say "Soon".
- Sheets, not boxes: no outlines around content; group with paper, shadow and space.
- Colour by role, via tokens (`ink`, `known`, `learning`, …), never raw hex or neutrals for those roles.
- One X icon (`XIcon`), never ✕/× text. Stars, not flags.
- Every control is a real `<button>`/`<a>`, keyboard-usable, ≥44px tall (32px keys in toolbars, dialog footers, the study header).
- Respect reduced motion (system setting and Settings › Reduce motion).

## How it's built
Layers, in `src/index.css` import order. Markup stays plain Tailwind (`neutral-*`, square, bordered); the theme files restyle it.
1. `src/index.css`: Tailwind, semantic tokens in `@theme` (wireframe defaults), dark palette, keyframes.
2. `src/theme/stationery.css`: palette, fonts, hook classes (below).
3. `src/theme/rustic.css`: Handwriting + Materials (`html.rustic-hand`, `html.rustic-materials`).
4. `src/theme/structure-sheets.css`: Sheets (`html.structure-sheets`).
- `src/theme/ThemeLayers.tsx` sets the `<html>` classes (`ClassVariant`; production = first option of each).
- Theme CSS is unlayered, so it beats Tailwind utilities. Keep overrides in theme files, not in components.
- Don't `color-mix()` with `var(--color-neutral-*)` in theme files: the build inlines the default palette. Use plain vars or hex.

### Hook classes (no effect without the theme)
`desk` (page background) · `sheet` (paper shadow) · `manila` / `manila-dark` (folders) · `ruled` (study card face: header line; definition side in Inter) / `ruled-blank` (term side) / `ruled-top` (deck card header line) · `nav-active` + `nav-label` (current nav item) · `seg-on` / `segmented` (Segmented) · `row` (label + control rows) · `pencil` (progress bars) · `marker` (inline highlighter) · `sidebar` · `bg-ink` (primary).

## Tokens
| Role | Token | Light | Dark |
|---|---|---|---|
| Card stock / surface | `white` | #fffdf8 | #1c1a16 |
| Desk | `--color-desk` | #f4eee2 + grain, vignette, fibres | #161410 |
| Text | `neutral-900` | #221f1a | #f3ebda |
| Text, secondary | `neutral-600` | #685e4b | #b1a794 |
| Divider / track | `neutral-200`, `track` | #e8dfcb | #35312a |
| Primary, known | `ink`, `known` | #24395f (hover #2e4a7a) | #a9c1ea |
| Highlighter / learning | `--color-highlight`, `learning` | #fbe27c / #f2cf4a | #6b5a19 / #b39424 |
| Missed / got | `missed`, `got` | #b8432f / #2f6b4b | #f08f7c / #8fd1a8 |
| Ruled lines / header line | `--color-rule`, `--color-margin` | #d3e1f0 / #e6a1a1 | #2d3b4a / #6a3333 |
| Manila / kraft | `--color-manila`, `--color-kraft` | #f1e2ba / #d4b98c | #3a3222 / #3a2f22 |
- Warm neutral scale and dark values in `stationery.css` (`:root`, `:root.dark`). Dark = night desk.
- Theme: Settings › Appearance (Light / Dark / System). `html.dark`; `index.html` applies it before first paint.

## Type
- Fraunces (`font-display`): h1/h2, deck and folder names, study card text, ring number. h1 `text-3xl` with a pen squiggle under it.
- Inter: UI. Caveat (`--font-hand`): small uppercase labels become handwritten ink notes (Continue, Known, Today, group labels, Soon). Not on the study card.
- Fonts from Google Fonts in `index.html`; fall back to Georgia / system sans / cursive.

## Surfaces (Sheets)
- **Sheet:** any bordered block → no outline, 14px radius, soft shadow. Bands and rows at its edges follow the corners.
- **Inner rules:** faint `neutral-200`, inset 20px from the sheet's edges (vertical cell rules inset 14px top/bottom). Tinted header/footer bands inside sheets and dialogs are transparent.
- **Dialogs, menus, select lists:** sheets with a deeper shadow. Menus are top-layer popovers (never clipped), 4px from the trigger, flip up when needed.
- **Keys:** 10px radius, hairline `neutral-200`, small shadow; `h-11` page actions, `h-8` in toolbars and footers. Primary: ink fill, 10px, ink shadow, speckled like a stamp.
- **Segmented:** a `neutral-100` tray; the chosen option is a raised white tab with a highlighter underline.
- **Switch:** round track and knob; on = ink. Knob springs across.
- **Fields:** 10px radius, hairline; `SearchField` has its own X clear.
- **Chips / kbd:** 6px. **Progress:** round ends.
- **Sidebar:** kraft paper with a shadow onto the desk; links 44px rows, 10px radius; current page = highlighter stroke behind the label (no fill or bar). Phones: kraft top bar, scrolling link row.

## Signature details
- **Highlighter:** current nav item (sidebar, Settings menu), chosen options.
- **Pencil progress:** dotted baseline; known = hatched ink, learning = hatched highlighter, round ends.
- **Handwriting:** labels only (see Type).
- **Desk:** warm vignette and long paper fibres; the Home Continue note is taped down, rotated −0.4°.
- Keep it to these. No paper clips, stains or doodles.

## Cards and folders
- **Study card:** 3:2, max 672px, `rounded-2xl`, paper shadow. Term side: blank card with a red header line. Definition side: same red header line, no rules, Inter. Star top-right on each face.
- **Deck card** (default layout `S · Stationery`, `DeckGrid`): 5:3 `rounded-2xl` index card, red header line, name centred in Fraunces; a pile behind (0–3 by size) that fans on hover; card lifts 4px. Click = open deck; bottom-right dog-ear (28px, 44px on hover) = Study. ⋯ menu hidden until hover/focus; right-click opens it at the pointer.
- **Folder** (`ManilaFolder`): back panel with a tab, up to 3 deck sheets peeking (slide up on hover), front panel with the name. Click = open; ⋯ / right-click = Study folder + actions.
- Names keep "1–3" and " ·" together (`keepRanges`).
- **Card list** (`CardList`, every list of cards): one slip per card, term │ definition (2:3, stacked on phones), pencil (edit, where the list allows it) + star at the right. Hide definitions blurs them; hover/focus peeks.

## Pages
- **Home:** title + search (decks, folders, cards; results replace the page). Continue note (most recent deck, bar, Resume = primary). Overview: Cards / New / Learning / Known (2×2 on phones). Recent decks: 3 deck cards.
- **Decks / folder pages:** title (breadcrumb on folders), Import · New folder · + New deck (primary); search within the folder; folders then decks. Rename / Move / Duplicate / Delete dialogs `max-w-md`; deleting a folder moves its contents up.
- **Deck page:** title + Practice test · Study (primary) · ⋯ (Import cards…); New / Learning / Known strip; Cards with search, Hide definitions, + Add card (card dialog); pencil on a card edits it.
- **Card dialog** (`CardDialog`, `max-w-lg`): Term, Definition (`RichField`: TipTap, toolbar of 32px keys B · I · U · S · code · • list · 1. list · code block; keys skip Tab, shortcuts in titles), Deck (Select). Add: stays open for the next card; footer shows ⌘↵ hint, then “Added ‘…’ · N so far”; Done. Fields grow to 40dvh then scroll; the body scrolls between fixed header/footer. Same-term note (case-insensitive, per deck). Unsaved text: Esc / X / backdrop / Cancel ask “Discard this card?” (Keep editing · Discard) in the footer. Edit: Delete… (quiet, left; confirm step in the same dialog) · Cancel · Save. Ctrl/⌘+Enter submits. Also opens over a study session with `E`.
- **Study:** header: deck · method menus, cog, X (exit to deck; `Esc`; the start panel has no X of its own). Start panel (Cards / Front / Shuffle, More options → custom session) → card + Missed / Got it (40% until flipped) → summary (score, time; Restart = primary). Graded card slides off (Got it → right, Missed → left). Cog = session options (Front, Shuffle, Repeat missed, Flip animation).
- **Practice test:** setup (Cards / Prompt / Questions) → numbered question squares, choices as rows with A–D keys, Previous / Next, Submit on the last → result.
- **Tests:** decks with best score / last taken; recent results.
- **Stats:** Time studied (Today / This week / All time + calendar: one square per day, ~22px, weeks fit the width; shades of ink by time; click a day for its details) · Progress (ring on known/learning/new, legend) · Decks (name │ bar │ known/total).
- **Settings:** search (`/`), sticky section menu (md+), sections with a quiet Reset each: Appearance (Theme; Accent colour, Font, Density, Deck style = Soon), Studying (Show first, Shuffle, Auto-flip, Card text size), Practice tests (defaults), Accessibility (Read cards aloud, Reduce motion), Keyboard shortcuts, Data (Download / Restore / Clear…).
- **Import** (`ImportDialog`, `max-w-2xl`): paste, drop or choose a file (.txt .csv .tsv .json, Anki plain text); separator auto-detected (override with Segmented), Swap sides; preview (count, skipped lines, first 5); new deck name + folder, or into the current deck. `.apkg` explains how to export instead. Parsing: `src/data/importCards.ts`.

## Motion
- Pages: by depth (deeper: in from 40px right; back: from the left; same level: 6px rise). 180–240ms `ease-out`. Keyframes `page-*` in `src/index.css`.
- Menus: fade + 4px slide, 150ms. Dialogs: fade + scale 0.98→1, 150ms, vignette backdrop.
- Cards: flip 500ms; next card fades/scales in 250ms; deck card lifts and its pile fans, 200ms.
- Icon buttons: icon turns 90° on hover (500ms overshoot), scales 0.9 on press. Stars pop on starring.
- All off under reduced motion.

## Components (where things live)
- Shells: `Modal.tsx` (every dialog; never taller than the window; `guard` can hold a close), `Dropdown.tsx` (menus, key classes), `Select.tsx` (no native `<select>`), `SetupPanel.tsx` / `StartPanel.tsx`, `Segmented.tsx`, `Switch.tsx`, `SearchField.tsx`, `XIcon.tsx` (`XIcon`, `CloseButton`), `StarButton.tsx`, `SettingsCog.tsx`, `CardDialog.tsx` + `RichField.tsx` (lazy), `CardText.tsx` (a card side: HTML or plain text with line breaks; `.rich` styles in `index.css`).
- Decks: `DeckGrid.tsx` (layouts, `ManilaFolder`, dog-ear cards), `DeckList.tsx` (Tests rows), `ItemActions.tsx` (⋯ menu + dialogs), `NewItemDialog.tsx`, `ImportDialog.tsx`, `DeckTreePicker.tsx` + `CustomSessionDialog.tsx`.
- Stats: `TimeStudiedOptions.tsx` (calendar in use), `TimeChart.tsx`.
- Settings data: `src/settings/flashcardSettings.tsx` (one saved copy: study, test defaults, text size, auto-flip, read aloud, reduce motion, theme).
- Legacy: `src/components/ui.ts` rounded classes; only `eyebrow` is current.

## Dev variants (dev only)
`src/dev/variants.tsx`: `<Variant>` swaps a section, `ClassVariant` swaps an `<html>` class. Alt+V = pick mode; the Variants panel (bottom right) lists every switch on the page; choices saved in localStorage. Production = first option.
- **Structure:** Sheets (in use) · Notebook (`structure-notebook.css`: ruled page, boxes dissolve, dotted leaders, circled choices) · Soft 3D (`structure-soft.css`: clay surfaces, raised/sunken, 3D tilt) · Boxes (before).
- **Rustic:** Handwriting, Materials (on) · Imperfect edges (off; vector pen outlines in `rustic.css`, regenerate with `scripts/rustic-outlines.py`).
- **Decks & folders:** S · Stationery (in use) plus earlier explorations (Boxes, F1–F6 card styles, A/B/C boxes, A1–A5 surfaces).
- **Time studied:** Calendar (in use) · Chart and other options.
- Directions considered but not built: Editorial / Swiss, Soft modern app, Retro terminal.

## Not yet restyled
- The study page's empty-deck message (legacy `ui.ts`).
- Design exploration pages (unlinked): `/design/buttons`, `/design/menus`, `/design/time`.
