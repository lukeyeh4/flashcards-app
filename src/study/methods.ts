// Ways to study a deck or folder (the study page's method menu).

/** `path` takes the deck/folder page path, e.g. /decks/colonial-america. */
export type StudyMethod = { label: string; path?: (base: string) => string }

export const studyMethods: StudyMethod[] = [
  { label: 'Flashcards', path: (base) => `${base}/study` },
  { label: 'Practice test', path: (base) => `${base}/test` },
  { label: 'Write (type the answer)' },
  { label: 'Match' },
  { label: 'Spaced repetition' },
]
