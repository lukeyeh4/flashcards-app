// First-run content: written to the database the first time the app opens (see db.ts).
// No study history: every card starts New and every deck "never" studied.
import type { StoredCard, StoredDeck, StoredFolder } from './db'

type SeedCard = Omit<StoredCard, 'pos'>

const cards: SeedCard[] = [
  // Colonial America
  { id: 'c1', deckId: 'colonial-america', front: 'Mayflower Compact', back: '1620 agreement for self-government at Plymouth', type: 'Basic (reversible)', tags: 'plymouth' },
  { id: 'c2', deckId: 'colonial-america', front: 'Jamestown', back: 'First permanent English settlement (1607)', type: 'Basic', tags: 'virginia' },
  { id: 'c3', deckId: 'colonial-america', front: 'The [...] Great Awakening began in the 1730s.', back: 'First', type: 'Cloze', tags: 'religion' },
  { id: 'c4', deckId: 'colonial-america', front: 'Which colony was founded as a haven for Quakers?', back: 'Pennsylvania', type: 'Multiple choice', tags: 'middle colonies' },
  { id: 'c5', deckId: 'colonial-america', front: 'Salutary neglect', back: 'British policy of loosely enforcing trade laws', type: 'Basic', tags: 'policy' },
  { id: 'c6', deckId: 'colonial-america', front: "Bacon's Rebellion", back: '1676 Virginia uprising of frontier farmers against Governor Berkeley', type: 'Basic', tags: 'virginia' },
  // Revolution & Constitution
  { id: 'r1', deckId: 'revolution', front: 'Stamp Act', back: '1765 direct tax on printed materials; sparked "no taxation without representation"', type: 'Basic', tags: 'taxes' },
  { id: 'r2', deckId: 'revolution', front: 'Common Sense', back: "Thomas Paine's 1776 pamphlet arguing for independence", type: 'Basic', tags: 'ideas' },
  { id: 'r3', deckId: 'revolution', front: 'Battle of Saratoga', back: '1777 American victory that brought France into the war', type: 'Basic', tags: 'war' },
  { id: 'r4', deckId: 'revolution', front: 'Articles of Confederation', back: 'First US constitution (1781); weak central government, no power to tax', type: 'Basic', tags: 'government' },
  { id: 'r5', deckId: 'revolution', front: 'Great Compromise', back: 'Bicameral Congress: House by population, Senate equal per state', type: 'Basic', tags: 'constitution' },
  // Civil War & Reconstruction
  { id: 'w1', deckId: 'civil-war', front: 'Compromise of 1850', back: 'California admitted free; stricter Fugitive Slave Act', type: 'Basic', tags: 'sectionalism' },
  { id: 'w2', deckId: 'civil-war', front: 'Dred Scott v. Sandford', back: '1857 ruling that enslaved people were not citizens; Congress could not ban slavery in territories', type: 'Basic', tags: 'courts' },
  { id: 'w3', deckId: 'civil-war', front: 'Emancipation Proclamation', back: '1863 order freeing enslaved people in Confederate-held areas', type: 'Basic', tags: 'war' },
  { id: 'w4', deckId: 'civil-war', front: '13th Amendment', back: 'Abolished slavery (1865)', type: 'Basic', tags: 'amendments' },
  { id: 'w5', deckId: 'civil-war', front: 'Compromise of 1877', back: 'Hayes becomes president; federal troops leave the South, ending Reconstruction', type: 'Basic', tags: 'reconstruction' },
  // Gilded Age
  { id: 'g1', deckId: 'gilded-age', front: 'Sherman Antitrust Act', back: '1890 law banning monopolies and trusts that restrain trade', type: 'Basic', tags: 'economy' },
  { id: 'g2', deckId: 'gilded-age', front: 'Gospel of Wealth', back: "Andrew Carnegie's idea that the rich should use their fortunes for public good", type: 'Basic', tags: 'ideas' },
  { id: 'g3', deckId: 'gilded-age', front: 'Pendleton Act', back: '1883 law creating a merit-based civil service', type: 'Basic', tags: 'government' },
  { id: 'g4', deckId: 'gilded-age', front: 'Homestead Strike', back: '1892 violent steelworkers strike against Carnegie Steel', type: 'Basic', tags: 'labor' },
]

export const seedCards: StoredCard[] = cards.map((c, pos) => ({ ...c, pos }))

export const seedFolders: StoredFolder[] = [
  { id: 'period-1-3', name: 'Period 1–3 · 1491–1800', pos: 0 },
  { id: 'period-4-6', name: 'Period 4–6 · 1800–1898', pos: 1 },
]

export const seedDecks: StoredDeck[] = [
  { id: 'colonial-america', name: 'Colonial America', tag: 'colonial', folderId: 'period-1-3', pos: 0 },
  { id: 'revolution', name: 'Revolution & Constitution', tag: 'revolution', folderId: 'period-1-3', pos: 1 },
  { id: 'civil-war', name: 'Civil War & Reconstruction', tag: 'civil war', folderId: 'period-4-6', pos: 2 },
  { id: 'gilded-age', name: 'Gilded Age', tag: 'exam prep', folderId: 'period-4-6', pos: 3 },
]
