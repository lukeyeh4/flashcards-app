# Project

## Goal
A study app built around flashcards and practice tests, with a high level of customizability and quality-of-life features. It should feel fast and get out of the way, and let users shape how they study instead of forcing one workflow.

Down the road it should support Anki-style spaced repetition and be able to import Anki decks.

## Status (wireframe)
Clickable wireframe on built-in sample data (`src/data/sample.ts`). Deck/folder edits last until reload; flashcard settings, stars and test results are saved in the browser.
- **Built:** Home (continue, totals, recent decks, search), Decks (folders with nesting, boxes, search, new deck/folder, rename/move/duplicate/delete), deck page (stats, card list, hide definitions), flashcards (start panel, flip, grade, undo, star, custom session, summary), practice test (multiple choice, setup, results), Tests page, sidebar. Decks and whole folders can be studied and tested.
- **Not yet:** real storage (Dexie), saving cards from the editor, Export, Anki .apkg import, Stats, study history (streaks, "studied today"), typed/true-false/matching questions, Write/Match modes, spaced repetition, restyling Settings and the card editor.

## Visual design
Wireframe today. Four aesthetic directions are listed in DESIGN.md › Aesthetic directions; Stationery (1) is being built on branch `aesthetic-stationery`.

## Core features (v1)
- **Decks & cards**: create, edit, organize decks (folders/tags), and bulk-edit cards.
- **Card types**: basic (front/back), reversible, cloze, multiple choice. Rich text, images, and code blocks.
- **Study modes**:
  - Flashcard review (flip, mark known/unknown)
  - Practice tests built from a deck (multiple choice, typed answer, true/false, matching)
  - Shuffle, filter by tag, or study only missed cards
- **Progress tracking**: per-deck stats, accuracy, streaks, history of test results.
- **Import/export**: CSV/TSV and JSON, so data is never locked in.

## Customizability
- Themes (light/dark/custom), fonts, and card layout.
- Configurable study sessions: card order, session length, which side is shown first, timers on/off.
- Custom card templates and fields.
- Configurable test generation: question types, number of questions, grading strictness (e.g. typo tolerance for typed answers).

## Quality of life
- Keyboard shortcuts for everything (flip, grade, next, edit in place).
- Quick-add cards from anywhere; edit a card mid-session without losing your place.
- Undo for grading and edits.
- Search across all decks.
- Works offline; data saved locally and automatically.
- Resume an interrupted session where you left off.

## Later
- **Spaced repetition (Anki-style)**: scheduler (FSRS, with SM-2 as an option), due queues, daily new/review limits, ease/interval settings per deck.
- **Anki import**: read `.apkg` files (notes, cards, media, review history where possible).
- Mobile-friendly layout or native app.
- Sharing decks.
- AI-assisted card generation from notes or documents.

## Non-goals (for now)
- Accounts, cloud sync, or multi-user support. This is a personal tool.
- Social features or a public deck marketplace.
- Full Anki add-on compatibility.
