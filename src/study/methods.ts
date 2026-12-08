// Ways to study a deck (the study page's method menu).

export type StudyMethod = { label: string; path?: (deckId: string) => string }

export const studyMethods: StudyMethod[] = [
  { label: 'Flashcards', path: (id) => `/decks/${id}/study` },
  { label: 'Practice test', path: (id) => `/decks/${id}/test` },
  { label: 'Write (type the answer)' },
  { label: 'Match' },
  { label: 'Spaced repetition' },
]
