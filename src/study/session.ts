// A flashcard study session: pure state + reducer, no React or storage.
// Spaced repetition (FSRS) can later replace the two-button grading here.

export type Grade = 'missed' | 'got'

export type SessionState = {
  /** Card ids in the order they'll be shown this round. */
  order: string[]
  /** Index into `order` of the card on screen. Equals order.length when the round is done. */
  index: number
  flipped: boolean
  /** Grades for order[0..index-1], in the same order. */
  grades: Grade[]
}

export type SessionAction =
  | { type: 'flip' }
  | { type: 'grade'; grade: Grade }
  | { type: 'undo' }
  | { type: 'shuffle' }
  | { type: 'restart'; ids: string[] }

export function startSession(ids: string[]): SessionState {
  return { order: [...ids], index: 0, flipped: false, grades: [] }
}

export function isDone(s: SessionState): boolean {
  return s.index >= s.order.length
}

export function missedIds(s: SessionState): string[] {
  return s.grades.flatMap((g, i) => (g === 'missed' ? [s.order[i]] : []))
}

function shuffled<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function sessionReducer(s: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'flip':
      return isDone(s) ? s : { ...s, flipped: !s.flipped }
    case 'grade':
      // Grading is only allowed once the answer has been seen.
      if (isDone(s) || !s.flipped) return s
      return { ...s, index: s.index + 1, flipped: false, grades: [...s.grades, action.grade] }
    case 'undo':
      if (s.index === 0) return s
      return { ...s, index: s.index - 1, flipped: true, grades: s.grades.slice(0, -1) }
    case 'shuffle':
      // Only reorder cards not yet seen; the current card stays put until graded.
      if (isDone(s)) return s
      return {
        ...s,
        order: [...s.order.slice(0, s.index + 1), ...shuffled(s.order.slice(s.index + 1))],
      }
    case 'restart':
      return startSession(action.ids)
  }
}
