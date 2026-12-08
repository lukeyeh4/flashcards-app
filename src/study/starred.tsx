import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { starredCards } from '../data/sample'

// Starred card ids, shared app-wide and saved in localStorage (seeded from sample data).

const KEY = 'starred-cards'

function load(): Set<string> {
  try {
    const saved = localStorage.getItem(KEY)
    return new Set(saved ? (JSON.parse(saved) as string[]) : starredCards)
  } catch {
    return new Set(starredCards)
  }
}

type Ctx = { starred: Set<string>; toggleStar: (id: string) => void }
const StarredContext = createContext<Ctx | null>(null)

export function StarredProvider({ children }: { children: ReactNode }) {
  const [starred, setStarred] = useState(load)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify([...starred])), [starred])
  const toggleStar = useCallback((id: string) => {
    setStarred((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])
  return <StarredContext.Provider value={{ starred, toggleStar }}>{children}</StarredContext.Provider>
}

export function useStarred(): Ctx {
  const ctx = useContext(StarredContext)
  if (!ctx) throw new Error('useStarred needs StarredProvider')
  return ctx
}
