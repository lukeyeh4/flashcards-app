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
  return deck
}

/** Wireframe: add an empty folder for this session (not saved). */
export function addFolder(name: string, parentId?: string): Folder {
  const folder: Folder = { id: uniqueSlug(name, 'folder', (x) => folders.some((f) => f.id === x)), name, parentId }
  folders.push(folder)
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

export const deckTree: TreeNode[] = decks.map((d) => {
  const children = Object.entries(sections[d.id] ?? {}).map(([name, cardIds]) => ({
    id: `${d.id}/${name}`,
    name,
    cardIds,
    children: [],
  }))
  return { id: d.id, name: d.name, cardIds: children.flatMap((c) => c.cardIds), children }
})

export const cardById = new Map(allCards.map((c) => [c.id, c]))
export const missedLastSession = new Set(['c2', 'c3', 'r4', 'w2', 'g3'])
export const starredCards = new Set(['c5', 'w5', 'r2'])

