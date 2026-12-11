import { useSyncExternalStore } from 'react'
import { db, persist, type Grade, type Review, type StoredCard, type StoredDeck, type StoredFolder } from './db'

// The app's data, held in memory and read synchronously by pages. loadData() fills it from
// IndexedDB before the app renders; every edit below also writes through to the database.

export const currentClass = { name: 'AP US History', short: 'AP' }

export const tags = ['colonial', 'revolution', 'civil war', 'exam prep']

export type CardStatus = 'New' | 'Learning' | 'Known'

export type Card = StoredCard & {
  /** From the review log: latest answer got it → Known, missed → Learning, never answered → New. */
  status: CardStatus
}

export type Deck = StoredDeck & {
  readonly cardCount: number
  /** "2h ago", "yesterday", "never", … */
  readonly lastStudied: string
}

/** A subcategory of decks (e.g. a course period). Folders can nest via parentId. */
export type Folder = StoredFolder

const allCards: Card[] = []
export const decks: Deck[] = []
export const folders: Folder[] = []
export const cardById = new Map<string, Card>()
/** Each card's answers, oldest first. */
const reviewsByCard = new Map<string, Review[]>()
/** Cards whose latest answer was Missed. */
export const missedLastSession = new Set<string>()
let nextPos = 0

export function timeAgo(at: number | undefined, now = Date.now()): string {
  if (!at) return 'never'
  const mins = Math.floor((now - at) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days}d ago`
  return `${Math.floor(days / 7)}w ago`
}

function makeDeck(s: StoredDeck): Deck {
  return {
    ...s,
    get cardCount() {
      return cardsForDeck(this.id).length
    },
    get lastStudied() {
      return timeAgo(this.lastStudiedAt)
    },
  }
}

const storedDeck = ({ id, name, tag, folderId, lastStudiedAt, pos }: Deck): StoredDeck => ({ id, name, tag, folderId, lastStudiedAt, pos })
const storedCard = ({ id, deckId, front, back, frontHtml, backHtml, type, tags, pos }: Card): StoredCard => ({ id, deckId, front, back, frontHtml, backHtml, type, tags, pos })
const storedFolder = ({ id, name, parentId, pos }: Folder): StoredFolder => ({ id, name, parentId, pos })

function updateStatus(cardId: string) {
  const card = cardById.get(cardId)
  const latest = reviewsByCard.get(cardId)?.at(-1)
  if (card) card.status = !latest ? 'New' : latest.grade === 'got' ? 'Known' : 'Learning'
  if (latest?.grade === 'missed') missedLastSession.add(cardId)
  else missedLastSession.delete(cardId)
}

/** Reads everything from IndexedDB into memory. Call once, before rendering. */
export async function loadData() {
  const [ds, fs, cs, rs] = await Promise.all([
    db.decks.orderBy('pos').toArray(),
    db.folders.orderBy('pos').toArray(),
    db.cards.orderBy('pos').toArray(),
    db.reviews.orderBy('at').toArray(),
  ])
  decks.splice(0, decks.length, ...ds.map(makeDeck))
  folders.splice(0, folders.length, ...fs)
  allCards.splice(0, allCards.length, ...cs.map((c): Card => ({ ...c, status: 'New' })))
  cardById.clear()
  allCards.forEach((c) => cardById.set(c.id, c))
  reviewsByCard.clear()
  for (const r of rs) reviewsByCard.set(r.cardId, [...(reviewsByCard.get(r.cardId) ?? []), r])
  missedLastSession.clear()
  allCards.forEach((c) => updateStatus(c.id))
  nextPos = Math.max(-1, ...ds.map((d) => d.pos), ...fs.map((f) => f.pos), ...cs.map((c) => c.pos)) + 1
}

export function cardsForDeck(deckId: string): Card[] {
  return allCards.filter((c) => c.deckId === deckId)
}

export function deckById(id: string | undefined): Deck {
  return decks.find((d) => d.id === id) ?? decks[0]
}

/** A url-safe id from a name, not already `taken`. */
function uniqueSlug(name: string, fallback: string, taken: (id: string) => boolean): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback
  let id = base
  for (let i = 2; taken(id); i++) id = `${base}-${i}`
  return id
}

/** Add an empty deck. The id is a slug of the name, made unique. */
export function addDeck(name: string, folderId?: string): Deck {
  const id = uniqueSlug(name, 'deck', (x) => x === 'folder' || decks.some((d) => d.id === x))
  const deck = makeDeck({ id, name, tag: '', folderId, pos: nextPos++ })
  decks.push(deck)
  persist(() => db.decks.put(storedDeck(deck)))
  changed()
  return deck
}

// --- Change signal: pages call useDataVersion() so they re-render after any edit ---

let version = 0
const listeners = new Set<() => void>()
function changed() {
  version++
  listeners.forEach((l) => l())
}
export function useDataVersion(): number {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => version,
  )
}

// --- Review log ---

/** Records an answer; returns its id (for undo). Updates the card's status and the deck's last studied. */
export function recordAnswer(cardId: string, grade: Grade): string | undefined {
  const card = cardById.get(cardId)
  if (!card) return undefined
  const review: Review = { id: crypto.randomUUID(), cardId, deckId: card.deckId, grade, at: Date.now() }
  reviewsByCard.set(cardId, [...(reviewsByCard.get(cardId) ?? []), review])
  updateStatus(cardId)
  const deck = decks.find((d) => d.id === card.deckId)
  if (deck) deck.lastStudiedAt = review.at
  persist(() => db.transaction('rw', db.reviews, db.decks, async () => {
    await db.reviews.add(review)
    if (deck) await db.decks.put(storedDeck(deck))
  }))
  changed()
  return review.id
}

/** Removes an answer (undo); the card's status goes back to what it was before it. */
export function removeAnswer(reviewId: string) {
  for (const [cardId, list] of reviewsByCard) {
    if (!list.some((r) => r.id === reviewId)) continue
    reviewsByCard.set(cardId, list.filter((r) => r.id !== reviewId))
    updateStatus(cardId)
    persist(() => db.reviews.delete(reviewId))
    changed()
    return
  }
}

function dropReviews(cardIds: string[]) {
  cardIds.forEach((id) => {
    reviewsByCard.delete(id)
    missedLastSession.delete(id)
  })
  persist(() => db.reviews.where('cardId').anyOf(cardIds).delete())
}

/** Folders that can't hold `folderId`: itself and everything inside it. */
export function folderAndDescendants(folderId: string): Set<string> {
  const out = new Set([folderId])
  for (const f of folders) if (f.parentId === folderId) folderAndDescendants(f.id).forEach((id) => out.add(id))
  return out
}

export function renameItem(kind: 'deck' | 'folder', id: string, name: string) {
  if (kind === 'deck') {
    const deck = decks.find((d) => d.id === id)
    if (deck) {
      deck.name = name
      persist(() => db.decks.put(storedDeck(deck)))
    }
  } else {
    const folder = folderById(id)
    if (folder) {
      folder.name = name
      persist(() => db.folders.put(storedFolder(folder)))
    }
  }
  changed()
}

/** Move into `to` (top level when undefined). A folder can't move into itself or its subfolders. */
export function moveItem(kind: 'deck' | 'folder', id: string, to?: string) {
  if (kind === 'deck') {
    const deck = decks.find((d) => d.id === id)
    if (deck) {
      deck.folderId = to
      persist(() => db.decks.put(storedDeck(deck)))
    }
  } else {
    const folder = folderById(id)
    if (folder && !(to && folderAndDescendants(id).has(to))) {
      folder.parentId = to
      persist(() => db.folders.put(storedFolder(folder)))
    }
  }
  changed()
}

/** Copy a deck and its cards into the same folder, named "… (copy)". The copy starts unstudied. */
export function duplicateDeck(id: string): Deck {
  const source = deckById(id)
  const copy = addDeck(`${source.name} (copy)`, source.folderId)
  const copies = cardsForDeck(source.id).map((c, i): Card => ({ ...c, id: `${copy.id}:${i + 1}`, deckId: copy.id, status: 'New', pos: nextPos++ }))
  copies.forEach((card) => {
    allCards.push(card)
    cardById.set(card.id, card)
  })
  persist(() => db.cards.bulkPut(copies.map(storedCard)))
  changed()
  return copy
}

/** Add cards to a deck (Import). New cards start as New. */
export function addCards(deckId: string, cards: { front: string; back: string }[]) {
  let n = cardsForDeck(deckId).length
  const added: Card[] = []
  for (const c of cards) {
    let id = `${deckId}:${++n}`
    while (cardById.has(id)) id = `${deckId}:${++n}`
    const card: Card = { id, deckId, front: c.front, back: c.back, type: 'Basic', tags: '', status: 'New', pos: nextPos++ }
    allCards.push(card)
    cardById.set(id, card)
    added.push(card)
  }
  persist(() => db.cards.bulkPut(added.map(storedCard)))
  changed()
}

/** What the card editor saves: plain text of each side, plus HTML for a formatted side. */
export type CardContent = Pick<Card, 'front' | 'back' | 'frontHtml' | 'backHtml'>

/** Add one card (card editor). Starts as New. */
export function addCard(deckId: string, content: CardContent): Card {
  let n = cardsForDeck(deckId).length + 1
  while (cardById.has(`${deckId}:${n}`)) n++
  const card: Card = { id: `${deckId}:${n}`, deckId, ...content, type: 'Basic', tags: '', status: 'New', pos: nextPos++ }
  allCards.push(card)
  cardById.set(card.id, card)
  persist(() => db.cards.put(storedCard(card)))
  changed()
  return card
}

/** Edit a card's text, or move it to another deck. Its answers move with it. */
export function updateCard(id: string, patch: CardContent & { deckId: string }) {
  const card = cardById.get(id)
  if (!card) return
  Object.assign(card, patch)
  const answers = reviewsByCard.get(id) ?? []
  answers.forEach((r) => (r.deckId = patch.deckId))
  persist(() => db.transaction('rw', db.cards, db.reviews, async () => {
    await db.cards.put(storedCard(card))
    if (answers.length) await db.reviews.bulkPut(answers)
  }))
  changed()
}

/** Delete one card and its answers. */
export function deleteCard(id: string) {
  const i = allCards.findIndex((c) => c.id === id)
  if (i < 0) return
  allCards.splice(i, 1)
  cardById.delete(id)
  dropReviews([id])
  persist(() => db.cards.delete(id))
  changed()
}

/** Delete a deck, its cards and their answers. */
export function deleteDeck(id: string) {
  const ids: string[] = []
  for (let i = allCards.length - 1; i >= 0; i--) {
    if (allCards[i].deckId === id) {
      ids.push(allCards[i].id)
      cardById.delete(allCards[i].id)
      allCards.splice(i, 1)
    }
  }
  const i = decks.findIndex((d) => d.id === id)
  if (i >= 0) decks.splice(i, 1)
  dropReviews(ids)
  persist(() => db.transaction('rw', db.decks, db.cards, async () => {
    await db.decks.delete(id)
    await db.cards.where('deckId').equals(id).delete()
  }))
  changed()
}

/** Delete a folder; its decks and subfolders move up into its parent. */
export function deleteFolder(id: string) {
  const folder = folderById(id)
  if (!folder) return
  const movedDecks = decks.filter((d) => d.folderId === id)
  const movedFolders = folders.filter((f) => f.parentId === id)
  movedDecks.forEach((d) => (d.folderId = folder.parentId))
  movedFolders.forEach((f) => (f.parentId = folder.parentId))
  folders.splice(folders.indexOf(folder), 1)
  persist(() => db.transaction('rw', db.decks, db.folders, async () => {
    await db.folders.delete(id)
    await db.decks.bulkPut(movedDecks.map(storedDeck))
    await db.folders.bulkPut(movedFolders.map(storedFolder))
  }))
  changed()
}

/** Add an empty folder. */
export function addFolder(name: string, parentId?: string): Folder {
  const folder: Folder = { id: uniqueSlug(name, 'folder', (x) => folders.some((f) => f.id === x)), name, parentId, pos: nextPos++ }
  folders.push(folder)
  persist(() => db.folders.put(storedFolder(folder)))
  changed()
  return folder
}

export function folderById(id: string | undefined): Folder | undefined {
  return folders.find((f) => f.id === id)
}

/** Folders directly inside `parentId` (top level when undefined). */
export function foldersIn(parentId?: string): Folder[] {
  return folders.filter((f) => f.parentId === parentId)
}

/** Decks directly inside `folderId` (top level when undefined). */
export function decksIn(folderId?: string): Deck[] {
  return decks.filter((d) => d.folderId === folderId)
}

/** Every deck in a folder and its subfolders (all decks when undefined). */
export function decksUnder(folderId?: string): Deck[] {
  if (folderId === undefined) return decks
  return [...decksIn(folderId), ...foldersIn(folderId).flatMap((f) => decksUnder(f.id))]
}

/** What a study/test session runs on: one deck, or every card in a folder (subfolders included). */
export type StudySet = { kind: 'deck' | 'folder'; id: string; name: string; cards: Card[]; deckIds: string[]; /** Its page (exit goes here). */ path: string }

export function studySet(params: { deckId?: string; folderId?: string }): StudySet {
  const folder = folderById(params.folderId)
  if (folder) {
    const ds = decksUnder(folder.id)
    return { kind: 'folder', id: folder.id, name: folder.name, cards: ds.flatMap((x) => cardsForDeck(x.id)), deckIds: ds.map((x) => x.id), path: `/decks/folder/${folder.id}` }
  }
  const deck = deckById(params.deckId)
  return { kind: 'deck', id: deck.id, name: deck.name, cards: cardsForDeck(deck.id), deckIds: [deck.id], path: `/decks/${deck.id}` }
}

/** Folder chain from the top down to `id` (for breadcrumbs). */
export function folderPath(id: string | undefined): Folder[] {
  const f = folderById(id)
  return f ? [...folderPath(f.parentId), f] : []
}

// --- Subcategories (deck → section) and per-card study history, for the custom session picker ---

export type TreeNode = { id: string; name: string; cardIds: string[]; children: TreeNode[] }

const sections: Record<string, Record<string, string[]>> = {
  'colonial-america': { Settlements: ['c1', 'c2', 'c4'], 'Society & Religion': ['c3'], 'Conflict & Policy': ['c5', 'c6'] },
  revolution: { 'Road to Revolution': ['r1', 'r2'], 'The War': ['r3'], 'Founding Documents': ['r4', 'r5'] },
  'civil-war': { 'Sectional Crisis': ['w1', 'w2'], 'The War': ['w3'], Reconstruction: ['w4', 'w5'] },
  'gilded-age': { 'Industry & Labor': ['g2', 'g4'], 'Politics & Reform': ['g1', 'g3'] },
}

/** Decks (with their sections) as a tree, built from the current decks. */
export function getDeckTree(): TreeNode[] {
  return decks.map((d) => {
    const children = Object.entries(sections[d.id] ?? {}).map(([name, cardIds]) => ({
      id: `${d.id}/${name}`,
      name,
      cardIds,
      children: [],
    }))
    const cardIds = children.length ? children.flatMap((c) => c.cardIds) : cardsForDeck(d.id).map((c) => c.id)
    return { id: d.id, name: d.name, cardIds, children }
  })
}
export const starredCards = new Set(['c5', 'w5', 'r2'])
