import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

// One copy of the study settings for the whole app (flashcards, tests, display), saved in localStorage.
// Edited from the study page's cog, the custom session dialog (on Start), and the Settings page.

export type Front = 'term' | 'definition'
export type TextSize = 'small' | 'medium' | 'large'
export type FlashcardSettings = {
  front: Front
  shuffle: boolean
  repeatMissed: boolean
  animate: boolean
  /** Card text size while studying. */
  textSize: TextSize
  /** Seconds before an unflipped card turns over on its own; 0 = off. */
  autoFlip: 0 | 3 | 5 | 10
  /** Speak each side as it's shown (speechSynthesis). */
  readAloud: boolean
  /** Practice test setup defaults. */
  testPrompt: Front
  testCount: '5' | '10' | 'all'
  /** Practice tests: wrong answers written by Claude (needs an API key; see data/aiChoices.ts). */
  aiChoices: boolean
  /** App-wide: animations and transitions off (on top of the system setting). */
  reduceMotion: boolean
  /** App-wide colour theme; System follows the OS. */
  theme: 'light' | 'dark' | 'system'
}

const KEY = 'flashcard-settings'
export const defaultFlashcardSettings: FlashcardSettings = {
  front: 'term',
  shuffle: false,
  repeatMissed: false,
  animate: true,
  textSize: 'medium',
  autoFlip: 0,
  readAloud: false,
  testPrompt: 'term',
  testCount: 'all',
  aiChoices: true,
  reduceMotion: false,
  theme: 'light',
}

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
  // Reduce motion: a class on <html> that index.css uses to switch animations off everywhere.
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion)
  }, [settings.reduceMotion])
  // Theme: `dark` class on <html> (index.css flips the neutral palette). System follows the OS live.
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => document.documentElement.classList.toggle('dark', settings.theme === 'dark' || (settings.theme === 'system' && media.matches))
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [settings.theme])
  const update = (patch: Partial<FlashcardSettings>) => setSettings((s) => ({ ...s, ...patch }))
  return <SettingsContext.Provider value={{ settings, update }}>{children}</SettingsContext.Provider>
}

export function useFlashcardSettings(): Ctx {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useFlashcardSettings needs FlashcardSettingsProvider')
  return ctx
}
