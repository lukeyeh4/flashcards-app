import Dexie, { type EntityTable } from 'dexie'
import { seedCards, seedDecks, seedFolders } from './seed'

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
  type: string
  tags: string
  pos: number
}
export type StoredDeck = { id: string; name: string; tag: string; folderId?: string; lastStudiedAt?: number; pos: number }
export type StoredFolder = { id: string; name: string; parentId?: string; pos: number }

export type Grade = 'got' | 'missed'
/** One answer. The review log is the source of truth for card status. */
export type Review = { id: string; cardId: string; deckId: string; grade: Grade; at: number }

export const db = new Dexie('flashcards') as Dexie & {
  cards: EntityTable<StoredCard, 'id'>
  decks: EntityTable<StoredDeck, 'id'>
  folders: EntityTable<StoredFolder, 'id'>
  reviews: EntityTable<Review, 'id'>
}

db.version(1).stores({
  cards: 'id, deckId, pos',
  decks: 'id, pos',
  folders: 'id, pos',
  reviews: 'id, cardId, deckId, at',
})

db.on('populate', (tx) => {
  tx.table('cards').bulkAdd(seedCards)
  tx.table('decks').bulkAdd(seedDecks)
  tx.table('folders').bulkAdd(seedFolders)
})

/** Runs a write in the background; the in-memory copy has already changed. */
export function persist(write: () => Promise<unknown>) {
  write().catch((e) => console.error('Saving failed', e))
}
