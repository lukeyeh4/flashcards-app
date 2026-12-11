import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

// Practice test results, newest first, saved in localStorage (starts empty).

/** `deckId` is the deck's id, or the folder's id for a folder test. */
export type TestResult = { deckId: string; score: number; total: number; at: number }

const KEY = 'test-results'
const HOUR = 3_600_000
function load(): TestResult[] {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? (JSON.parse(saved) as TestResult[]) : []
  } catch {
    return []
  }
}

type Ctx = { results: TestResult[]; addResult: (r: Omit<TestResult, 'at'>) => void }
const TestResultsContext = createContext<Ctx | null>(null)

export function TestResultsProvider({ children }: { children: ReactNode }) {
  const [results, setResults] = useState(load)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(results)), [results])
  const addResult = useCallback((r: Omit<TestResult, 'at'>) => setResults((rs) => [{ ...r, at: Date.now() }, ...rs]), [])
  return <TestResultsContext.Provider value={{ results, addResult }}>{children}</TestResultsContext.Provider>
}

export function useTestResults(): Ctx {
  const ctx = useContext(TestResultsContext)
  if (!ctx) throw new Error('useTestResults needs TestResultsProvider')
  return ctx
}

/** "just now", "3h ago", "yesterday", "4d ago". */
export function timeAgo(at: number): string {
  const h = Math.floor((Date.now() - at) / HOUR)
  if (h < 1) return 'just now'
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return d === 1 ? 'yesterday' : `${d}d ago`
}
