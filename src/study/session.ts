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
  /** Whether each grade re-queued its card (same order as `grades`), so undo takes back only those copies. */
  requeued: boolean[]
  /** Missed cards are re-queued at the end until answered correctly. */
  repeatMissed: boolean
  /** Counts restarts (the round timer resets on it). */
  round: number
}

export type SessionAction =
  | { type: 'flip' }
  | { type: 'grade'; grade: Grade }
  | { type: 'undo' }
  | { type: 'shuffle' }
  | { type: 'restart'; ids: string[]; repeatMissed?: boolean }
  | { type: 'unshuffle'; ids: string[] }
  | { type: 'setRepeatMissed'; on: boolean }
  | { type: 'drop'; id: string }

export function startSession(ids: string[], repeatMissed = false): SessionState {
  return { order: [...ids], index: 0, flipped: false, grades: [], requeued: [], repeatMissed, round: 0 }
}

export function isDone(s: SessionState): boolean {
  return s.index >= s.order.length
}

/** Distinct cards missed at least once, in first-missed order. */
export function missedIds(s: SessionState): string[] {
  return [...new Set(s.grades.flatMap((g, i) => (g === 'missed' ? [s.order[i]] : [])))]
}

export function shuffled<T>(items: T[]): T[] {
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
    case 'grade': {
      // Grading is only allowed once the answer has been seen.
      if (isDone(s) || !s.flipped) return s
      const requeue = s.repeatMissed && action.grade === 'missed'
      return {
        ...s,
        index: s.index + 1,
        flipped: false,
        grades: [...s.grades, action.grade],
        requeued: [...s.requeued, requeue],
        order: requeue ? [...s.order, s.order[s.index]] : s.order,
      }
    }
    case 'undo': {
      if (s.index === 0) return s
      const index = s.index - 1
      // Drop the copy that grading this card re-queued. A shuffle may have moved it, so take
      // its last occurrence after the card rather than the end of the queue.
      const copyAt = s.requeued.at(-1) ? s.order.lastIndexOf(s.order[index]) : -1
      return {
        ...s,
        index,
        flipped: true,
        grades: s.grades.slice(0, -1),
        requeued: s.requeued.slice(0, -1),
        order: copyAt > index ? s.order.filter((_, i) => i !== copyAt) : s.order,
      }
    }
    case 'shuffle':
      // Only reorder cards not yet seen; the current card stays put until graded.
      if (isDone(s)) return s
      return {
        ...s,
        order: [...s.order.slice(0, s.index + 1), ...shuffled(s.order.slice(s.index + 1))],
      }
    case 'unshuffle': {
      // Put cards not yet seen back in the given order; the current card stays put.
      if (isDone(s)) return s
      const rank = new Map(action.ids.map((id, i) => [id, i]))
      const rest = [...s.order.slice(s.index + 1)].sort((a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0))
      return { ...s, order: [...s.order.slice(0, s.index + 1), ...rest] }
    }
    case 'drop':
      // A card was deleted mid-session: take it out of what's still to come (graded rounds stay).
      if (isDone(s)) return s
      return {
        ...s,
        order: [...s.order.slice(0, s.index), ...s.order.slice(s.index).filter((id) => id !== action.id)],
        flipped: s.order[s.index] === action.id ? false : s.flipped,
      }
    case 'setRepeatMissed':
      return { ...s, repeatMissed: action.on }
    case 'restart':
      return { ...startSession(action.ids, action.repeatMissed ?? s.repeatMissed), round: s.round + 1 }
  }
}
