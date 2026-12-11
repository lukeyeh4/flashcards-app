# Project

## Goal
A study app built around flashcards and practice tests, with a high level of customizability and quality-of-life features. It should feel fast and get out of the way, and let users shape how they study instead of forcing one workflow.

Down the road it should support Anki-style spaced repetition and be able to import Anki decks.

## Status (clickable prototype)
Decks, folders, cards and every flashcard answer are saved in IndexedDB (first run starts empty; the browser is asked to keep this storage permanently, and sample data from earlier builds is removed once). Card status (New / Learning / Known) comes from each card’s latest answer (Got it = Known, Missed = Learning). Flashcards run in rounds: each round after the first is the cards still learning, until all are known. Settings, stars, test results and study time are saved in localStorage (all start empty).
- **Built:** Home (continue, recent decks), Decks (nested folders, search, new deck/folder, rename/move/duplicate/delete), deck page (stats, card list, hide definitions), card dialog (add, edit, move to another deck, delete; also from a study session with E; formatting: bold, italic, underline, strike, code, lists, code blocks), Import (paste or file: CSV/TSV/text/JSON/Anki plain text), flashcards (start panel, flip, grade, undo, star, auto-flip, read aloud, custom session, summary), practice test (multiple choice and Timeline questions, or mixed; setup, results; optional AI wrong answers from Claude Haiku with your own API key, saved per card), Timeline mockup (APUSH: drag dated cards into chronological order as a test question; card Date field; Import takes dates from a third column or finds them in the card text (Find dates, on by default); sample deck in `samples/apush-timeline.csv`), Tests, Stats (time studied calendar, progress), Settings (search, sections, theme incl. dark mode), sidebar. Decks and whole folders can be studied and tested.
- **Not yet:** Don’t know and I was right (see Later), images in cards, formatting in practice tests (they use plain text), card types beyond term/definition, resuming a session after leaving, Export, Anki .apkg import, streaks, typed/true-false/matching questions, Write/Match modes, Timeline extras (Find dates for cards already in a deck, "Which came first?" questions), spaced repetition, more Appearance options (accent, font, density, deck style), multiple classes.

## Visual design
"Study desk" stationery look (DESIGN.md): paper sheets on a warm desk, navy ink, highlighter, index cards and manila folders, handwritten labels. Lives on branch `aesthetic-stationery`; `main` is still the wireframe.

## Core features (v1)
- **Decks & cards**: create, edit, organize decks (folders/tags), and bulk-edit cards.
- **Card types**: basic (front/back), reversible, cloze, multiple choice. Rich text, images, and code blocks.
- **Study modes**:
  - Flashcard review (flip, mark known/unknown)
  - Practice tests built from a deck (multiple choice, typed answer, true/false, matching)
  - Timeline (APUSH): a practice-test question type: drag 4–5 dated events into chronological order. Needs a date on each card. Doesn't change Known status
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
- **Don’t know** (flashcards before the flip, practice tests while answering): reveals the answer and counts it as missed.
- **I was right** (each item in See missed, flashcards and tests): marks a missed answer correct; tests update the saved score.

## Non-goals (for now)
- Accounts, cloud sync, or multi-user support. This is a personal tool.
- Social features or a public deck marketplace.
- Full Anki add-on compatibility.
