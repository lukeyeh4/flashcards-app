import { useEffect, useSyncExternalStore } from 'react'

// Time spent studying (flashcards + practice tests), seconds per local day, saved in localStorage
// (starts empty). Per day we also keep seconds per deck/folder and
// cards graded, for the Stats calendar's day details.

/** "2026-12-09" → seconds studied that day. */
export type StudyLog = Record<string, number>

/** One day's breakdown: seconds per deck or folder id, and cards graded in flashcards. */
export type DayDetail = { sets: Record<string, number>; got: number; missed: number }

const KEY = 'study-time'
const DETAIL_KEY = 'study-days'
const listeners = new Set<() => void>()

/** Local date key, "2026-12-09". */
export function keyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Local date key, `daysAgo` days before today. */
export function dayKey(daysAgo = 0): string {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return keyOf(d)
}

function load(): StudyLog {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? (JSON.parse(saved) as StudyLog) : {}
  } catch {
    return {}
  }
}

let log = load()

function loadDetails(): Record<string, DayDetail> {
  try {
    const saved = localStorage.getItem(DETAIL_KEY)
    return saved ? (JSON.parse(saved) as Record<string, DayDetail>) : {}
  } catch {
    return {}
  }
}

let details = loadDetails()

function save() {
  localStorage.setItem(KEY, JSON.stringify(log))
  localStorage.setItem(DETAIL_KEY, JSON.stringify(details))
  listeners.forEach((l) => l())
}

function updateToday(change: (d: DayDetail) => DayDetail) {
  const today = dayKey()
  details = { ...details, [today]: change(details[today] ?? { sets: {}, got: 0, missed: 0 }) }
}

function addSecond(setId: string) {
  const today = dayKey()
  log = { ...log, [today]: (log[today] ?? 0) + 1 }
  updateToday((d) => ({ ...d, sets: { ...d.sets, [setId]: (d.sets[setId] ?? 0) + 1 } }))
  save()
}

/** Counts a graded flashcard toward today. */
export function recordReview(grade: 'got' | 'missed') {
  updateToday((d) => ({ ...d, [grade]: d[grade] + 1 }))
  save()
}

/** Takes back a graded flashcard (undo). */
export function unrecordReview(grade: 'got' | 'missed') {
  updateToday((d) => ({ ...d, [grade]: Math.max(0, d[grade] - 1) }))
  save()
}

const EMPTY: DayDetail = { sets: {}, got: 0, missed: 0 }

/** A day's breakdown (empty if nothing was logged). */
export function useDayDetail(key: string | undefined): DayDetail {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => (key && details[key]) || EMPTY,
  )
}

export function useStudyLog(): StudyLog {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => log,
  )
}

/** Counts time toward today (and toward `setId`, a deck or folder) while `running` and the tab is visible. */
export function useStudyTimer(running: boolean, setId: string) {
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') addSecond(setId)
    }, 1000)
    return () => clearInterval(id)
  }, [running, setId])
}

/** 0 → "0m", 25 min → "25m", 90 min → "1.5h". */
export function formatDuration(seconds: number): string {
  const min = Math.round(seconds / 60)
  return min < 60 ? `${min}m` : `${(min / 60).toFixed(1).replace(/\.0$/, '')}h`
}
