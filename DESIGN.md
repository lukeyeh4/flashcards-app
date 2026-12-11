# Design

Source of truth for visual design. **Editing rule:** keep entries short: rules, values, and where they live. No prose; rationale only when it prevents a mistake.

## The look (Natural)
Paper objects on a soft, warm surface, lit from above. Decks are coloured card stacks, folders are manila, cards are thick white card stock. Keys press down; fields are recessed. One sans (Figtree). Warm, quiet, few buttons.

## Principles
- Content over chrome. **No unnecessary subtext.** A flashcard shows only its side's text.
- One green (primary) key per view. Fewer buttons: group extras in a menu (`+ New`, ⋯).
- No New / Learning / Known labels anywhere. Progress = Known only: the green band in a deck stack, green bars on Stats.
- No pill boxes; no long boxes split by line separators. Group with paper, shadow and space.
- No placeholders: real data or nothing. Missing deck/folder/page → `NotFound`.
- One X icon (`XIcon`), never ✕/× text. Stars, not flags.
- Every control is a real `<button>`/`<a>`, keyboard-usable, ≥40px tall.
- Respect reduced motion (system setting and Settings › Reduce motion).

## How it's built
- `src/index.css`: Tailwind, `@theme` tokens (wireframe defaults), keyframes, `.rich`. Imports the theme.
- `src/theme/natural.css`: tokens (unlayered `:root` / `:root.dark`, beat `@theme`), backdrop on `html`, component classes in `@layer components`.
- Dark mode = `html.dark` (Settings › Appearance; `index.html` applies it before paint). Tailwind `dark:` follows the OS, not the app: put dark rules in `natural.css`.
- Deck colours: `src/data/deckColors.ts` (`deckPaint`, `colorOf`; decks without a colour get one from their id).

### Classes (`natural.css`)
`key` (paper key) · `key-primary` (green) · `key-danger` (terracotta) · `inset` (recessed: fields, search, current nav, segmented track) · `quiet` (icon/text button, no surface until hover) · `paper` (white sheet: dialogs, menus, panels) · `stock` (white card stock) · `stage` (study/test backdrop) · `lift` (hover lift) · `fade-bottom` / `fade-y` (text cut off / scrolling; only when it overflows, via `useOverflows`).
- `Dropdown.tsx` key constants map onto these (`keycapClass` = small `key`, `keycapPrimaryClass` = `key key-primary`).

## Tokens
| Role | Value |
|---|---|
| Text / muted | #2A241D / #5E5244 (`neutral-900` / `neutral-600`) |
| Paper | #FFFFFF; card stock low #F1ECE3, edge #CFC2AA |
| Backdrop | radial #F8F1E4 → #F1E7D6 → #EADDC8 (study: centred, #E9DCC6) |
| Primary / known (`ink`) | #3A7458, top #4A8A69, edge #1F4632 |
| Danger / missed | #C4572F, top #D86C42, edge #7E3519 |
| Star | #D49B2A |
| Known band | #BCD8AE / edge #5E9474 |
| Deck colours (face / low / edge) | ochre #FBEACB #F0D7A6 #CFAE6B · clay #F8E0D5 #EEC8B7 #CD9A83 · sage #E6F0E1 #D2E2CB #A9C29F · sky #E1ECF4 #CADCEA #94AFC4 · plum #F0E4F1 #E0CCE4 #AE91B6 |
| Manila | back #C9963F→#B9852F, front #EBC27A→#DDAE5F, text #3A2C16 / #5A4423 |
- Dark: warm charcoal backdrop, `white` = #2A2620, lighter green.

## Type
Figtree 400–800. h1 40/800 −0.025em · h2 22/800 · deck/card names 21/800 · body 15–17. Labels sentence case, bold, no uppercase (except Home's "CONTINUE").

## Surfaces
- **Keys:** 13px radius, 4px edge below, press down 3px. Heights 40–60 (`h-10` toolbars, `h-12` page actions, `h-[60px]` grade keys).
- **Inset:** 12px radius, inner shadow. Fields `h-11`; focus = 2px green outline.
- **Segmented:** inset track; chosen option a small raised paper key.
- **Switch:** round inset track (green when on), raised knob.
- **Dialogs / menus:** `paper`, 16px radius. Menu rows rounded, hover tint, no rules. Footer: Cancel `quiet`, action `key-primary` (Delete = `key-danger`).

## Deck stack, folder, card
- **Deck stack** (`Stacks.tsx`): tinted gradient top card, name + "N cards". Layers under it = `layersFor(cards)` (0 empty, else 2–6), each `0 4k 0 −k` low + edge. Bottom `round(layers × known / cards)` layers use the known band colours. `lift` on hover. ⋯ menu (round dots, `quiet`-style: 10px radius, warm see-through tint on hover/open) hidden until hover/focus; right-click opens it. Menu: Study, Edit…, Move to…, Duplicate, Delete…
- **Folder:** manila back + tab, up to 2 sheets in its decks' colours peeking, front panel with name + "N decks". Menu: Study folder, Rename…, Move to…, New deck here…, Delete…
- **Card** (`CardList`): white `stock`, date 13/700 muted above the term when set, term 21/800, definition 15. Grid 3 / 2 / 1 columns (one column in dialogs). Whole card = edit button. Gold star only when starred (shows on hover to star). Definition max 6 lines, then fades (`fade-bottom`); full text in the editor. Hide definitions blurs (same size as shown); hover/focus peeks, click keeps.
- **Colour picker** (`DeckColorPicker`): mini stacks, chosen = 3px green outline. New deck and Edit deck.

## Pages
- **Top bar** (`TopNav`): "Flashcards" · Home / Decks / Tests / Stats / Settings (current = inset). No global search.
- **Home:** greeting h1 · Continue stack (last studied deck, big, green Study) · Your decks (6 stacks, most recent first; All decks link past 6). No decks: one line + New deck.
- **Decks / folder:** h1 (breadcrumb on folders) · Study folder (folders) · `+ New` (New deck, New folder, Import cards…) · one grid: folders then decks.
- **Deck:** breadcrumb, h1 · ⋯ (Import cards…, Edit deck…, Delete deck…) · Practice test (the one testing button) · Study. Cards: h2 · search · eye (hide definitions; 40px, 12px radius, icon centred; on = `inset` + eye-off) · + Add card · card grid.
- **Import dialog:** Separator segmented · Find dates + Swap sides switches · inset preview (term · definition · date right, 600 muted); header "N cards · M with dates · K formatted" (HTML formatting kept via `data/richImport.ts`, editor schema only) · new deck: name + folder, then colour picker.
- **Card dialog:** inset rich fields; Date (plain inset field, optional; unreadable → terracotta outline + hint); Cancel quiet.
- **Study** (`stage`): quiet header: X · deck menu (switch deck, custom session, review method) · i / n · undo · cog. Start panel (paper) → white card tilted −0.4°, on a pile of the cards left; fixed size (3:2 from sm, `min(420px, 55vh)` tall on phones): text steps down a size past 100 / 250 / 500 characters, then scrolls inside the card (`fade-y`, click still flips); Missed (terracotta) · Got it (green), 460px, dimmed until flipped. Rounds: round 1 = chosen cards; next round = cards still learning (latest answer Missed), until none; header shows “Round N” (800, ink) before i / n from round 2. Round end: “Round N done” / “Done” / “All known in N rounds”, known / session cards 64/800, “cards known · N still learning (terracotta) · time”, Round N+1: N cards (primary) / Study again, quiet See still learning · Custom session. Start panel: “N known · N learning · N new” under the title.
- **Practice test** (`stage`): numbered dots (current inset, answered green tint) · prompt 46/800 (smaller past 100 / 250 / 500 characters) · 2×2 answer keys with letter badges, answers max 4 lines (…; full text in title) (chosen = green outline + badge) · Previous (quiet) · Next · Submit. Done: score, See missed, Retake. AI choices: Start shows “Writing answer choices…” (pulse) + Use deck answers; a fallback adds one small grey line under the dots.
  - Setup rows: Type (Multiple choice / Timeline / Mixed; only with ≥4 dated cards) · Cards · Prompt (not for Timeline) · Dates (Any / Close together; Timeline only) · Questions. Mixed ≈ 1 Timeline question in 5. Every question = 1 point.
  - **Timeline question** (`TimelineQuestion.tsx`): h2 "Put these in order" 40/800 + "Earliest at the top" · cards centred on the page: rows = left gutter 112px (date, empty while answering · pin 14px on the 2px `neutral-300` axis) · `stock` card (front 17/700, grip icon) · empty right gutter 112px. Phones: 64px left, no right gutter. Dialogs: `centered={false}`. Drag lifts: −0.6°, 1.02 scale, deeper shadow. Correct only when fully in order.
  - See missed: wrong Timeline questions as marked lists (date, definition 2 lines, ✓ green / X terracotta; right = largest set in order relative to each other), then missed cards.
- **Tests:** deck tiles in their colours with Take test · recent results on paper.
- **Stats:** Time studied (paper: totals + calendar, green shades) · Known (count / total + bar) · Decks (tiles in their colours, known bar).
- **Settings:** header on the body's grid (title over the menu, search ends at the boxes' right edge); inset section menu; sections are paper with rows, no rules. A row may carry a grey note under its label (13px); such rows wrap, control below on phones. API key: password field + Save, then `…last4` + Remove.

## Motion
- Pages: by depth (deeper from the right; back from the left; same level: rise). 180–240ms.
- Keys: lift 1px on hover, press 3px. Stacks lift 4px and tilt −0.5°.
- Cards: flip 500ms; graded card slides off (Got it → right, Missed → left).
- Menus fade + slide 4px; dialogs fade + scale. Stars pop. All off under reduced motion.

## Components (where things live)
- `TopNav.tsx`, `AppLayout.tsx` · `Stacks.tsx` (`StackGrid`, `stackShadow`, `layersFor`) · `DeckColorPicker.tsx` · `CardList.tsx` · `DeckList.tsx` (Tests) · `ItemActions.tsx` (⋯ menus + Edit/Move/Delete dialogs) · `NewItemDialog.tsx` · `ImportDialog.tsx` · `CardDialog.tsx` + `RichField.tsx` · `Modal.tsx` · `Dropdown.tsx` · `Select.tsx` · `Segmented.tsx` · `Switch.tsx` · `SearchField.tsx` · `XIcon.tsx` · `StarButton.tsx` · `SettingsCog.tsx` · `SetupPanel.tsx` / `StartPanel.tsx` · `TimeStudiedOptions.tsx` · `TimelineQuestion.tsx` (`TimelineList`, `pickEvents`, `inOrder`) · `data/dates.ts` (`parseDate`, `findDate`).

## Dev variants (dev only)
`src/dev/variants.tsx`: `<Variant>` swaps a section (Alt+V). Still used for Stats › Time studied (Calendar in use).

## Not yet restyled
- Design exploration pages (unlinked): `/design/buttons`, `/design/menus`, `/design/time`.
- Non-default Time studied options.
