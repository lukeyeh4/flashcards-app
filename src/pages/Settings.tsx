import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { keycapClass, keycapPrimaryClass } from '../components/Dropdown'
import Modal from '../components/Modal'
import SearchField from '../components/SearchField'
import Segmented from '../components/Segmented'
import Switch from '../components/Switch'
import { clearAiChoices, getApiKey, setApiKey } from '../data/aiChoices'
import { defaultFlashcardSettings, useFlashcardSettings, type FlashcardSettings } from '../settings/flashcardSettings'

// Settings: sticky section menu (scroll-spy) + search across every row.
// Session-only options (Repeat missed, Flip animation) live in the study cog, not here.
// See DESIGN.md › Settings page.

const sectionTitle = 'text-[22px] font-extrabold tracking-tight'
const box = 'paper py-2'
const rowClass = 'flex min-h-12 items-center justify-between gap-4 px-6 py-1.5 text-[15px] font-semibold'
const groupLabel = 'px-6 pt-4 pb-1 text-sm font-bold text-neutral-600'
const quietKey = `inline-flex items-center ${keycapClass} disabled:pointer-events-none disabled:opacity-40`

/** Everything the app saves in localStorage (dev-only keys excluded). */
const SAVED_KEYS = ['flashcard-settings', 'starred-cards', 'test-results', 'study-time', 'study-days']

type Row = { label: string; keywords?: string; group?: string; control: ReactNode; /** Small print under the label. */ note?: string }
type Section = { id: string; title: string; rows: Row[]; /** Settings a section's Reset puts back. */ resets?: (keyof FlashcardSettings)[] }

/** A key drawn as a small square keycap. */
function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-linear-to-b from-white to-neutral-100 px-1.5 font-sans text-xs font-bold text-neutral-800 shadow-[0_2px_0_var(--n-key-edge)]">
      {children}
    </kbd>
  )
}

/** Alternatives separated by "or"; a two-key entry is a range (1–4). */
function Keys({ options }: { options: string[][] }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-neutral-500">
      {options.map((keys, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span className="mr-0.5">or</span>}
          <Kbd>{keys[0]}</Kbd>
          {keys[1] && (
            <>
              –<Kbd>{keys[1]}</Kbd>
            </>
          )}
        </span>
      ))}
    </span>
  )
}

/** Keys as handled in Study.tsx and PracticeTest.tsx (plus / here). */
const shortcutRows: Row[] = (
  [
    ['Studying', 'Flip', [['Space'], ['Enter']]],
    ['Studying', 'Missed', [['1'], ['←']]],
    ['Studying', 'Got it', [['2'], ['→']]],
    ['Studying', 'Undo', [['Z']]],
    ['Studying', 'Star', [['S']]],
    ['Studying', 'Edit card', [['E']]],
    ['Studying', 'Exit', [['Esc']]],
    ['Practice test', 'Choose answer', [['1', '4'], ['A', 'D']]],
    ['Practice test', 'Previous / next', [['←'], ['→']]],
    ['Practice test', 'Next or submit', [['Enter']]],
    ['Practice test', 'Exit', [['Esc']]],
    ['Settings', 'Search settings', [['/']]],
  ] as [string, string, string[][]][]
).map(([group, label, keys]) => ({ group, label, keywords: 'keyboard shortcut key', control: <Keys options={keys} /> }))

function download() {
  const data = Object.fromEntries(SAVED_KEYS.flatMap((k) => (localStorage.getItem(k) === null ? [] : [[k, JSON.parse(localStorage.getItem(k)!)]])))
  const blob = new Blob([JSON.stringify({ app: 'flashcards', version: 1, data }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  const d = new Date()
  a.download = `flashcards-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

/** The user's Claude API key: shown masked once saved; kept in this browser only. */
function ApiKeyField() {
  const [saved, setSaved] = useState(getApiKey)
  const [draft, setDraft] = useState('')
  function save() {
    const key = draft.trim()
    if (!key) return
    setApiKey(key)
    setSaved(key)
    setDraft('')
  }
  if (saved) {
    return (
      <span className="flex items-center gap-2">
        <span className="font-mono text-sm text-neutral-600">…{saved.slice(-4)}</span>
        <button type="button" onClick={() => (setApiKey(''), setSaved(''))} className={quietKey}>
          Remove
        </button>
      </span>
    )
  }
  return (
    <form onSubmit={(e) => (e.preventDefault(), save())} className="flex items-center gap-2">
      <input
        type="password"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="sk-ant-…"
        aria-label="Claude API key"
        autoComplete="off"
        spellCheck={false}
        className="h-10 w-44 inset border-0 px-3 font-mono text-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ink"
      />
      <button type="submit" disabled={!draft.trim()} className={quietKey}>
        Save
      </button>
    </form>
  )
}

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export default function Settings() {
  const { settings: s, update } = useFlashcardSettings()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('appearance')
  const fileRef = useRef<HTMLInputElement>(null)
  const [clearOpen, setClearOpen] = useState(false)
  const [restoreError, setRestoreError] = useState(false)

  async function restore(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // choosing the same file again still fires
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (parsed?.app !== 'flashcards' || typeof parsed.data !== 'object') throw new Error('not a backup')
      for (const k of SAVED_KEYS) {
        if (k in parsed.data) localStorage.setItem(k, JSON.stringify(parsed.data[k]))
        else localStorage.removeItem(k)
      }
      location.reload() // every store reads localStorage on load
    } catch {
      setRestoreError(true)
    }
  }

  const sections: Section[] = [
    {
      id: 'appearance',
      title: 'Appearance',
      resets: ['theme'],
      rows: [
        {
          label: 'Theme',
          keywords: 'dark mode light system colour color night',
          control: (
            <Segmented
              label="Theme"
              value={s.theme}
              onChange={(theme) => update({ theme })}
              options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }]}
            />
          ),
        },
      ],
    },
    {
      id: 'study',
      title: 'Studying',
      resets: ['front', 'shuffle', 'autoFlip', 'textSize'],
      rows: [
        {
          label: 'Show first',
          keywords: 'front side term definition',
          control: (
            <Segmented label="Show first" value={s.front} onChange={(front) => update({ front })} options={[{ value: 'term', label: 'Term' }, { value: 'definition', label: 'Definition' }]} />
          ),
        },
        { label: 'Shuffle cards', keywords: 'order random', control: <Switch label="Shuffle cards" checked={s.shuffle} onChange={(shuffle) => update({ shuffle })} /> },
        {
          label: 'Auto-flip',
          keywords: 'timer flip automatically seconds',
          control: (
            <Segmented
              label="Auto-flip"
              value={String(s.autoFlip) as '0' | '3' | '5' | '10'}
              onChange={(v) => update({ autoFlip: Number(v) as FlashcardSettings['autoFlip'] })}
              options={[{ value: '0', label: 'Off' }, { value: '3', label: '3s' }, { value: '5', label: '5s' }, { value: '10', label: '10s' }]}
            />
          ),
        },
        {
          label: 'Card text size',
          keywords: 'font larger smaller zoom',
          control: (
            <Segmented label="Card text size" value={s.textSize} onChange={(textSize) => update({ textSize })} options={[{ value: 'small', label: 'S' }, { value: 'medium', label: 'M' }, { value: 'large', label: 'L' }]} />
          ),
        },
      ],
    },
    {
      id: 'tests',
      title: 'Practice tests',
      resets: ['testPrompt', 'testCount', 'aiChoices'],
      rows: [
        {
          label: 'Questions show',
          keywords: 'prompt term definition test',
          control: (
            <Segmented label="Questions show" value={s.testPrompt} onChange={(testPrompt) => update({ testPrompt })} options={[{ value: 'term', label: 'Term' }, { value: 'definition', label: 'Definition' }]} />
          ),
        },
        {
          label: 'Number of questions',
          keywords: 'count length test',
          control: (
            <Segmented label="Number of questions" value={s.testCount} onChange={(testCount) => update({ testCount })} options={[{ value: '5', label: '5' }, { value: '10', label: '10' }, { value: 'all', label: 'All' }]} />
          ),
        },
        {
          label: 'AI answer choices',
          keywords: 'claude ai wrong answers distractors multiple choice',
          control: <Switch label="AI answer choices" checked={s.aiChoices} onChange={(aiChoices) => update({ aiChoices })} />,
        },
        {
          label: 'Claude API key',
          keywords: 'anthropic ai key token',
          note: 'Kept in this browser only. Tests send card text to Anthropic.',
          control: <ApiKeyField />,
        },
        {
          label: 'Saved AI answers',
          keywords: 'claude ai cache clear',
          control: (
            <button type="button" onClick={() => void clearAiChoices()} className={quietKey}>
              Clear
            </button>
          ),
        },
      ],
    },
    {
      id: 'access',
      title: 'Accessibility',
      resets: ['readAloud', 'reduceMotion'],
      rows: [
        ...(canSpeak
          ? [{ label: 'Read cards aloud', keywords: 'speech voice audio tts sound', control: <Switch label="Read cards aloud" checked={s.readAloud} onChange={(readAloud) => update({ readAloud })} /> }]
          : []),
        { label: 'Reduce motion', keywords: 'animation transitions', control: <Switch label="Reduce motion" checked={s.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} /> },
      ],
    },
    { id: 'shortcuts', title: 'Keyboard shortcuts', rows: shortcutRows },
    {
      id: 'data',
      title: 'Data',
      rows: [
        { label: 'Back up', keywords: 'export download save', control: <button type="button" onClick={download} className={quietKey}>Download</button> },
        {
          label: 'Restore from backup',
          keywords: 'import upload load',
          control: (
            <>
              <button type="button" onClick={() => fileRef.current?.click()} className={quietKey}>
                Choose file…
              </button>
              <input ref={fileRef} type="file" accept="application/json,.json" onChange={restore} className="hidden" />
            </>
          ),
        },
        { label: 'Clear saved data', keywords: 'delete reset erase', control: <button type="button" onClick={() => setClearOpen(true)} className={quietKey}>Clear…</button> },
      ],
    },
  ]

  // Search: a row matches on its label, keywords, group or section title.
  const q = query.trim().toLowerCase()
  const shown = sections
    .map((sec) => ({ ...sec, rows: q ? sec.rows.filter((r) => `${sec.title} ${r.group ?? ''} ${r.label} ${r.keywords ?? ''}`.toLowerCase().includes(q)) : sec.rows }))
    .filter((sec) => sec.rows.length > 0)

  // Scroll-spy: the current section is the last one whose heading is within 120px of the top
  // (the last section once you hit the bottom, since it can't scroll up that far).
  const shownIds = shown.map((sec) => sec.id).join(',')
  useEffect(() => {
    const els = shownIds.split(',').flatMap((id) => document.getElementById(`settings-${id}`) ?? [])
    if (!els.length) return
    const pick = () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const passed = els.filter((el) => el.getBoundingClientRect().top <= 120)
      const current = atBottom ? els[els.length - 1] : (passed[passed.length - 1] ?? els[0])
      setActive(current.id.replace('settings-', ''))
    }
    pick()
    window.addEventListener('scroll', pick, { passive: true })
    window.addEventListener('resize', pick)
    return () => {
      window.removeEventListener('scroll', pick)
      window.removeEventListener('resize', pick)
    }
  }, [shownIds])

  // "/" jumps to search (unless already typing somewhere).
  const searchWrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key !== '/' || t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return
      e.preventDefault()
      searchWrap.current?.querySelector('input')?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="flex flex-col gap-8">
      {/* Same columns as the body below, so search ends at the section boxes' right edge. */}
      <header className="grid items-end gap-3 md:grid-cols-[11rem_minmax(0,42rem)] md:gap-8">
        <h1 className="text-[40px] leading-tight font-extrabold tracking-[-0.025em] whitespace-nowrap">Settings</h1>
        <div ref={searchWrap} className="w-full sm:w-72 sm:justify-self-end">
          <SearchField label="Search settings" value={query} onChange={setQuery} className="w-full" />
        </div>
      </header>

      <div className="grid gap-8 md:grid-cols-[11rem_minmax(0,42rem)]">
        {/* Section menu: sticky, square rows like the sidebar; current = fill + 2px bar. */}
        <nav aria-label="Settings sections" className="hidden md:block">
          <ul className="sticky top-8 flex flex-col">
            {shown.map((sec) => (
              <li key={sec.id}>
                <a
                  href={`#settings-${sec.id}`}
                  onClick={() => setActive(sec.id)}
                  aria-current={active === sec.id ? 'true' : undefined}
                  className={`flex h-10 items-center rounded-[11px] px-3.5 text-[15px] ${
                    active === sec.id ? 'inset font-bold text-neutral-900' : 'font-medium text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <span className="nav-label">{sec.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-col gap-10">
          {shown.length === 0 && <p className="text-sm text-neutral-600">No settings match “{query.trim()}”.</p>}
          {shown.map((sec) => {
            const changed = sec.resets?.some((k) => s[k] !== defaultFlashcardSettings[k])
            return (
              <section key={sec.id} id={`settings-${sec.id}`} aria-labelledby={`settings-${sec.id}-title`} className="flex scroll-mt-8 flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 id={`settings-${sec.id}-title`} className={sectionTitle}>{sec.title}</h2>
                  {sec.resets && (
                    <button
                      type="button"
                      disabled={!changed}
                      onClick={() => update(Object.fromEntries(sec.resets!.map((k) => [k, defaultFlashcardSettings[k]])))}
                      className={quietKey}
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className={box}>
                  {sec.rows.map((r, i) => (
                    <div key={`${r.group}-${r.label}`}>
                      {r.group && r.group !== sec.rows[i - 1]?.group && <h3 className={groupLabel}>{r.group}</h3>}
                      <div className={`${rowClass} ${r.note ? 'flex-wrap' : ''}`}>
                        {r.note ? (
                          <>
                            {/* Wide enough to read; the control drops below it on phones. */}
                            <span className="flex min-w-56 flex-1 flex-col py-1">
                              {r.label}
                              <span className="text-[13px] font-medium text-neutral-500">{r.note}</span>
                            </span>
                            <span className="ml-auto">{r.control}</span>
                          </>
                        ) : (
                          <>
                            <span>{r.label}</span>
                            {r.control}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </div>

      <Modal open={clearOpen} onClose={() => setClearOpen(false)} title="Clear saved data" width="max-w-md">
        <p className="px-5 py-4 text-sm text-neutral-700">Stars, test results, study time and settings in this browser will be deleted. Download a backup first to keep them.</p>
        <footer className="flex items-center justify-end gap-2 px-5 pt-3 pb-5">
          <button type="button" onClick={() => setClearOpen(false)} className="quiet h-10 px-4 text-[15px] font-bold">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              SAVED_KEYS.forEach((k) => localStorage.removeItem(k))
              location.reload()
            }}
            className={`h-10 ${keycapPrimaryClass}`}
          >
            Clear
          </button>
        </footer>
      </Modal>

      <Modal open={restoreError} onClose={() => setRestoreError(false)} title="Couldn’t restore" width="max-w-md">
        <p className="px-5 py-4 text-sm text-neutral-700">That file isn’t a flashcards backup. Choose a file made with Download.</p>
        <footer className="flex items-center justify-end gap-2 px-5 pt-3 pb-5">
          <button type="button" onClick={() => setRestoreError(false)} className={`h-10 ${keycapPrimaryClass}`}>
            OK
          </button>
        </footer>
      </Modal>
    </div>
  )
}
