import Dexie, { type EntityTable } from 'dexie'
import type { DeckColor } from './deckColors'

// IndexedDB storage. The app works on in-memory copies (sample.ts) loaded once at startup;
// every edit writes through to here. `pos` keeps the order things were created in.

export type StoredCard = {
  id: string
  deckId: string
  /** Plain text of each side (search, tests, read aloud, screen readers). */
  front: string
  back: string
  /** Formatted version of a side, from the card editor (TipTap HTML). Missing when the side is plain text. */
  frontHtml?: string
  backHtml?: string
  /** When it happened, as typed ("1848", "Apr 1861", "1861–1865"); read by data/dates.ts. Used by Timeline. */
  date?: string
  type: string
  tags: string
  pos: number
}
export type StoredDeck = { id: string; name: string; tag: string; folderId?: string; lastStudiedAt?: number; pos: number; color?: DeckColor }
export type StoredFolder = { id: string; name: string; parentId?: string; pos: number }

export type Grade = 'got' | 'missed'
/** One answer. The review log is the source of truth for card status. */
export type Review = { id: string; cardId: string; deckId: string; grade: Grade; at: number }
/** AI-written test choices for one card side (data/aiChoices.ts). `prompt`/`answer` are the card text they were
 *  written for, so an edited card asks again; `tidied` is the answer with formatting matched. */
export type StoredChoices = { key: string; prompt: string; answer: string; tidied: string; wrong: string[]; at: number }

export const db = new Dexie('flashcards') as Dexie & {
  cards: EntityTable<StoredCard, 'id'>
  decks: EntityTable<StoredDeck, 'id'>
  folders: EntityTable<StoredFolder, 'id'>
  reviews: EntityTable<Review, 'id'>
  choices: EntityTable<StoredChoices, 'key'>
}

db.version(1).stores({
  cards: 'id, deckId, pos',
  decks: 'id, pos',
  folders: 'id, pos',
  reviews: 'id, cardId, deckId, at',
})
// v2: cache for AI-written answer choices.
db.version(2).stores({ choices: 'key' })

/** Ask the browser not to evict this site's storage under disk pressure or after inactivity.
 *  Chrome grants it quietly (more readily for bookmarked/installed sites), Firefox may ask, Safari decides itself. */
export function requestPersistentStorage() {
  navigator.storage?.persisted?.().then((already) => already || navigator.storage.persist()).catch(() => {})
}

// Early builds seeded sample decks, stars, test results and study time. Remove them once, keeping
// anything the user made: sample cards go (with their answers); a sample deck or folder goes only if empty.
const SAMPLE_CARDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'r1', 'r2', 'r3', 'r4', 'r5', 'w1', 'w2', 'w3', 'w4', 'w5', 'g1', 'g2', 'g3', 'g4']
const SAMPLE_DECKS = ['colonial-america', 'revolution', 'civil-war', 'gilded-age']
const SAMPLE_FOLDERS = ['period-4-6', 'period-1-3']
const CLEANED = 'sample-data-removed'

export async function removeSampleData() {
  if (localStorage.getItem(CLEANED)) return
  await db.transaction('rw', db.cards, db.decks, db.folders, db.reviews, async () => {
    await db.cards.bulkDelete(SAMPLE_CARDS)
    await db.reviews.where('cardId').anyOf(SAMPLE_CARDS).delete()
    for (const id of SAMPLE_DECKS) {
      if ((await db.cards.where('deckId').equals(id).count()) === 0) await db.decks.delete(id)
    }
    for (const id of SAMPLE_FOLDERS) {
      const used = (await db.decks.filter((d) => d.folderId === id).count()) + (await db.folders.filter((f) => f.parentId === id).count())
      if (!used) await db.folders.delete(id)
    }
  })
  // Stars, test results and study time were seeded into localStorage on first save; real entries can't
  // be told apart from samples there, except stars (sample cards are gone) and the three sample tests.
  try {
    const stars = JSON.parse(localStorage.getItem('starred-cards') ?? '[]') as string[]
    localStorage.setItem('starred-cards', JSON.stringify(stars.filter((id) => !SAMPLE_CARDS.includes(id))))
    const results = JSON.parse(localStorage.getItem('test-results') ?? '[]') as { deckId: string; score: number; total: number }[]
    const sample = ['colonial-america 5/6', 'revolution 3/5', 'colonial-america 4/6']
    localStorage.setItem('test-results', JSON.stringify(results.filter((r) => !sample.includes(`${r.deckId} ${r.score}/${r.total}`))))
  } catch {
    // Unreadable: leave as is.
  }
  localStorage.removeItem('study-time')
  localStorage.removeItem('study-days')
  localStorage.setItem(CLEANED, '1')
}


/** Runs a write in the background; the in-memory copy has already changed. */
export function persist(write: () => Promise<unknown>) {
  write().catch((e) => console.error('Saving failed', e))
}
