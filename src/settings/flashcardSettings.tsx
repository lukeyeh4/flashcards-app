import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

// One copy of the flashcard settings for the whole app, saved in localStorage.
// Edited from the study page's cog, the custom session dialog (on Start), and the Settings page.

export type Front = 'term' | 'definition'
export type FlashcardSettings = { front: Front; shuffle: boolean; repeatMissed: boolean; animate: boolean }

const KEY = 'flashcard-settings'
export const defaultFlashcardSettings: FlashcardSettings = { front: 'term', shuffle: false, repeatMissed: false, animate: true }

function load(): FlashcardSettings {
  try {
    return { ...defaultFlashcardSettings, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return defaultFlashcardSettings
  }
}

type Ctx = { settings: FlashcardSettings; update: (patch: Partial<FlashcardSettings>) => void }
const SettingsContext = createContext<Ctx | null>(null)

export function FlashcardSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(load)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(settings)), [settings])
  const update = (patch: Partial<FlashcardSettings>) => setSettings((s) => ({ ...s, ...patch }))
  return <SettingsContext.Provider value={{ settings, update }}>{children}</SettingsContext.Provider>
}

export function useFlashcardSettings(): Ctx {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useFlashcardSettings needs FlashcardSettingsProvider')
  return ctx
}
