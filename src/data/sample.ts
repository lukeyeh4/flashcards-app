// Placeholder content for the wireframe. Replaced by real data (Dexie) later.

export const currentClass = { name: 'AP US History', short: 'AP' }

export const tags = ['colonial', 'revolution', 'civil war', 'exam prep']

export type Deck = {
  id: string
  name: string
  cardCount: number
  lastStudied: string
  tag: string
}

export const decks: Deck[] = [
  { id: 'colonial-america', name: 'Colonial America', cardCount: 48, lastStudied: '2h ago', tag: 'colonial' },
  { id: 'revolution', name: 'Revolution & Constitution', cardCount: 62, lastStudied: 'yesterday', tag: 'revolution' },
  { id: 'civil-war', name: 'Civil War & Reconstruction', cardCount: 75, lastStudied: '3d ago', tag: 'civil war' },
  { id: 'gilded-age', name: 'Gilded Age', cardCount: 40, lastStudied: '1w ago', tag: 'exam prep' },
]

export type CardRow = { front: string; back: string; type: string; tags: string; status: string }

export const cards: CardRow[] = [
  { front: 'Mayflower Compact', back: '1620 agreement for self-government at Plymouth', type: 'Basic (reversible)', tags: 'plymouth', status: 'Known' },
  { front: 'Jamestown', back: 'First permanent English settlement (1607)', type: 'Basic', tags: 'virginia', status: 'Learning' },
  { front: 'The [...] Great Awakening began in the 1730s.', back: 'First', type: 'Cloze', tags: 'religion', status: 'New' },
  { front: 'Which colony was founded as a haven for Quakers?', back: 'Pennsylvania', type: 'Multiple choice', tags: 'middle colonies', status: 'Learning' },
  { front: 'Salutary neglect', back: 'British policy of loosely enforcing trade laws', type: 'Basic', tags: 'policy', status: 'New' },
]

export function deckById(id: string | undefined): Deck {
  return decks.find((d) => d.id === id) ?? decks[0]
}
