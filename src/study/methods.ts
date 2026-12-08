// Ways to study a deck. Shared by the Study options dialog and the study page's method menu.

export type StudyMethod = { label: string; path?: (deckId: string) => string }

export const studyMethods: StudyMethod[] = [
  { label: 'Flashcards', path: (id) => `/decks/${id}/study` },
  { label: 'Practice test', path: (id) => `/decks/${id}/test` },
  { label: 'Custom study session', path: (id) => `/decks/${id}/study?custom=1` },
  { label: 'Write (type the answer)' },
  { label: 'Match' },
  { label: 'Spaced repetition' },
]
