import { useSyncExternalStore } from 'react'

// Placeholder content for the wireframe. Replaced by real data (Dexie) later.

export const currentClass = { name: 'AP US History', short: 'AP' }

export const tags = ['colonial', 'revolution', 'civil war', 'exam prep']

export type Card = {
  id: string
  deckId: string
  front: string
  back: string
  type: string
  tags: string
  status: string
}

const allCards: Card[] = [
  // Colonial America
  { id: 'c1', deckId: 'colonial-america', front: 'Mayflower Compact', back: '1620 agreement for self-government at Plymouth', type: 'Basic (reversible)', tags: 'plymouth', status: 'Known' },
  { id: 'c2', deckId: 'colonial-america', front: 'Jamestown', back: 'First permanent English settlement (1607)', type: 'Basic', tags: 'virginia', status: 'Learning' },
  { id: 'c3', deckId: 'colonial-america', front: 'The [...] Great Awakening began in the 1730s.', back: 'First', type: 'Cloze', tags: 'religion', status: 'New' },
  { id: 'c4', deckId: 'colonial-america', front: 'Which colony was founded as a haven for Quakers?', back: 'Pennsylvania', type: 'Multiple choice', tags: 'middle colonies', status: 'Learning' },
  { id: 'c5', deckId: 'colonial-america', front: 'Salutary neglect', back: 'British policy of loosely enforcing trade laws', type: 'Basic', tags: 'policy', status: 'New' },
  { id: 'c6', deckId: 'colonial-america', front: "Bacon's Rebellion", back: '1676 Virginia uprising of frontier farmers against Governor Berkeley', type: 'Basic', tags: 'virginia', status: 'New' },
  // Revolution & Constitution
  { id: 'r1', deckId: 'revolution', front: 'Stamp Act', back: '1765 direct tax on printed materials; sparked "no taxation without representation"', type: 'Basic', tags: 'taxes', status: 'Known' },
  { id: 'r2', deckId: 'revolution', front: 'Common Sense', back: "Thomas Paine's 1776 pamphlet arguing for independence", type: 'Basic', tags: 'ideas', status: 'Learning' },
  { id: 'r3', deckId: 'revolution', front: 'Battle of Saratoga', back: '1777 American victory that brought France into the war', type: 'Basic', tags: 'war', status: 'New' },
  { id: 'r4', deckId: 'revolution', front: 'Articles of Confederation', back: 'First US constitution (1781); weak central government, no power to tax', type: 'Basic', tags: 'government', status: 'New' },
  { id: 'r5', deckId: 'revolution', front: 'Great Compromise', back: 'Bicameral Congress: House by population, Senate equal per state', type: 'Basic', tags: 'constitution', status: 'New' },
  // Civil War & Reconstruction
  { id: 'w1', deckId: 'civil-war', front: 'Compromise of 1850', back: 'California admitted free; stricter Fugitive Slave Act', type: 'Basic', tags: 'sectionalism', status: 'Learning' },
  { id: 'w2', deckId: 'civil-war', front: 'Dred Scott v. Sandford', back: '1857 ruling that enslaved people were not citizens; Congress could not ban slavery in territories', type: 'Basic', tags: 'courts', status: 'New' },
  { id: 'w3', deckId: 'civil-war', front: 'Emancipation Proclamation', back: '1863 order freeing enslaved people in Confederate-held areas', type: 'Basic', tags: 'war', status: 'Known' },
  { id: 'w4', deckId: 'civil-war', front: '13th Amendment', back: 'Abolished slavery (1865)', type: 'Basic', tags: 'amendments', status: 'New' },
  { id: 'w5', deckId: 'civil-war', front: 'Compromise of 1877', back: 'Hayes becomes president; federal troops leave the South, ending Reconstruction', type: 'Basic', tags: 'reconstruction', status: 'New' },
  // Gilded Age
  { id: 'g1', deckId: 'gilded-age', front: 'Sherman Antitrust Act', back: '1890 law banning monopolies and trusts that restrain trade', type: 'Basic', tags: 'economy', status: 'New' },
  { id: 'g2', deckId: 'gilded-age', front: 'Gospel of Wealth', back: "Andrew Carnegie's idea that the rich should use their fortunes for public good", type: 'Basic', tags: 'ideas', status: 'Learning' },
  { id: 'g3', deckId: 'gilded-age', front: 'Pendleton Act', back: '1883 law creating a merit-based civil service', type: 'Basic', tags: 'government', status: 'New' },
  { id: 'g4', deckId: 'gilded-age', front: 'Homestead Strike', back: '1892 violent steelworkers strike against Carnegie Steel', type: 'Basic', tags: 'labor', status: 'New' },
]

export type Deck = {
  id: string
  name: string
  cardCount: number
  lastStudied: string
  tag: string
  /** Folder it sits in; top level when missing. */
  folderId?: string
}

/** A subcategory of decks (e.g. a course period). Folders can nest via parentId. */
export type Folder = { id: string; name: string; parentId?: string }

export const folders: Folder[] = [
  { id: 'period-1-3', name: 'Period 1–3 · 1491–1800' },
  { id: 'period-4-6', name: 'Period 4–6 · 1800–1898' },
]

const deckInfo: Omit<Deck, 'cardCount'>[] = [
  { id: 'colonial-america', name: 'Colonial America', lastStudied: '2h ago', tag: 'colonial', folderId: 'period-1-3' },
  { id: 'revolution', name: 'Revolution & Constitution', lastStudied: 'yesterday', tag: 'revolution', folderId: 'period-1-3' },
  { id: 'civil-war', name: 'Civil War & Reconstruction', lastStudied: '3d ago', tag: 'civil war', folderId: 'period-4-6' },
  { id: 'gilded-age', name: 'Gilded Age', lastStudied: '1w ago', tag: 'exam prep', folderId: 'period-4-6' },
]

export function cardsForDeck(deckId: string): Card[] {
  return allCards.filter((c) => c.deckId === deckId)
}

export const decks: Deck[] = deckInfo.map((d) => ({ ...d, cardCount: cardsForDeck(d.id).length }))

export function deckById(id: string | undefined): Deck {
  return decks.find((d) => d.id === id) ?? decks[0]
}

/**
 * Wireframe: add an empty deck for this session (not saved; gone after a reload).
 * The id is a slug of the name, made unique.
 */
/** A url-safe id from a name, not already `taken`. */
function uniqueSlug(name: string, fallback: string, taken: (id: string) => boolean): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback
  let id = base
  for (let i = 2; taken(id); i++) id = `${base}-${i}`
  return id
}

export function addDeck(name: string, folderId?: string): Deck {
  const id = uniqueSlug(name, 'deck', (x) => x === 'folder' || decks.some((d) => d.id === x))
  const deck: Deck = { id, name, cardCount: 0, lastStudied: 'never', tag: '', folderId }
  decks.push(deck)
  changed()
  return deck
}

// --- Wireframe edits (this session only; gone after a reload) ---
// Pages call useDataVersion() so they re-render after any change.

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

/** Folders that can't hold `folderId`: itself and everything inside it. */
export function folderAndDescendants(folderId: string): Set<string> {
  const out = new Set([folderId])
  for (const f of folders) if (f.parentId === folderId) folderAndDescendants(f.id).forEach((id) => out.add(id))
  return out
}

export function renameItem(kind: 'deck' | 'folder', id: string, name: string) {
  const item = kind === 'deck' ? decks.find((d) => d.id === id) : folderById(id)
  if (item) item.name = name
  changed()
}

/** Move into `to` (top level when undefined). A folder can't move into itself or its subfolders. */
export function moveItem(kind: 'deck' | 'folder', id: string, to?: string) {
  if (kind === 'deck') {
    const deck = decks.find((d) => d.id === id)
    if (deck) deck.folderId = to
  } else {
    const folder = folderById(id)
    if (folder && !(to && folderAndDescendants(id).has(to))) folder.parentId = to
  }
  changed()
}

/** Copy a deck and its cards into the same folder, named "… (copy)". */
export function duplicateDeck(id: string): Deck {
  const source = deckById(id)
  const copy = addDeck(`${source.name} (copy)`, source.folderId)
  cardsForDeck(source.id).forEach((c, i) => {
    const card = { ...c, id: `${copy.id}:${i + 1}`, deckId: copy.id }
    allCards.push(card)
    cardById.set(card.id, card)
  })
  copy.cardCount = cardsForDeck(copy.id).length
  copy.lastStudied = 'never'
  changed()
  return copy
}

/** Wireframe: add cards to a deck for this session (Import). New cards start as New. */
export function addCards(deckId: string, cards: { front: string; back: string }[]) {
  const deck = deckById(deckId)
  let n = cardsForDeck(deckId).length
  for (const c of cards) {
    let id = `${deckId}:${++n}`
    while (cardById.has(id)) id = `${deckId}:${++n}`
    const card: Card = { id, deckId, front: c.front, back: c.back, type: 'Basic', tags: '', status: 'New' }
    allCards.push(card)
    cardById.set(id, card)
  }
  deck.cardCount = cardsForDeck(deckId).length
  changed()
}

/** Delete a deck and its cards. */
export function deleteDeck(id: string) {
  for (let i = allCards.length - 1; i >= 0; i--) {
    if (allCards[i].deckId === id) {
      cardById.delete(allCards[i].id)
      allCards.splice(i, 1)
    }
  }
  const i = decks.findIndex((d) => d.id === id)
  if (i >= 0) decks.splice(i, 1)
  changed()
}

/** Delete a folder; its decks and subfolders move up into its parent. */
export function deleteFolder(id: string) {
  const folder = folderById(id)
  if (!folder) return
  decks.forEach((d) => d.folderId === id && (d.folderId = folder.parentId))
  folders.forEach((f) => f.parentId === id && (f.parentId = folder.parentId))
  folders.splice(folders.indexOf(folder), 1)
  changed()
}

/** Wireframe: add an empty folder for this session (not saved). */
export function addFolder(name: string, parentId?: string): Folder {
  const folder: Folder = { id: uniqueSlug(name, 'folder', (x) => folders.some((f) => f.id === x)), name, parentId }
  folders.push(folder)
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

export const cardById = new Map(allCards.map((c) => [c.id, c]))
export const missedLastSession = new Set(['c2', 'c3', 'r4', 'w2', 'g3'])
export const starredCards = new Set(['c5', 'w5', 'r2'])

