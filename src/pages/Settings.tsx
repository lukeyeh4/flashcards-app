import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { keycapClass, keycapPrimaryClass } from '../components/Dropdown'
import Modal from '../components/Modal'
import SearchField from '../components/SearchField'
import Segmented from '../components/Segmented'
import Switch from '../components/Switch'
import { defaultFlashcardSettings, useFlashcardSettings, type FlashcardSettings } from '../settings/flashcardSettings'

// Settings: sticky section menu (scroll-spy) + search across every row. Rows work, except Appearance
// placeholders marked Soon (muted, inert).
// Session-only options (Repeat missed, Flip animation) live in the study cog, not here.
// See DESIGN.md › Settings page.

const sectionTitle = 'text-xl font-semibold'
const box = 'border border-neutral-300 bg-white'
const rowClass = 'row flex min-h-12 items-center justify-between gap-4 border-b border-neutral-200 px-5 py-2 text-sm'
const groupLabel = 'border-b border-neutral-200 bg-neutral-50 px-5 py-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600'
const quietKey = `inline-flex items-center ${keycapClass} active:translate-y-px active:border-b! disabled:pointer-events-none disabled:opacity-40`

/** Everything the app saves in localStorage (dev-only keys excluded). */
const SAVED_KEYS = ['flashcard-settings', 'starred-cards', 'test-results', 'study-time', 'study-days']

type Row = { label: string; keywords?: string; group?: string; control: ReactNode; /** Not built yet: muted, “Soon”, control inert. */ soon?: boolean }
type Section = { id: string; title: string; rows: Row[]; /** Settings a section's Reset puts back. */ resets?: (keyof FlashcardSettings)[] }

/** A key drawn as a small square keycap. */
function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center border border-b-2 border-neutral-300 bg-white px-1.5 font-sans text-xs font-medium text-neutral-800">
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
        {
          label: 'Accent colour',
          keywords: 'color highlight',
          soon: true,
          control: (
            <span className="flex gap-1.5">
              {['bg-neutral-800', 'bg-blue-600', 'bg-emerald-600', 'bg-amber-500', 'bg-violet-600'].map((c, i) => (
                <span key={c} className={`size-5 border ${i === 0 ? 'border-neutral-900 outline-2 outline-offset-1 outline-neutral-400' : 'border-transparent'} ${c}`} />
              ))}
            </span>
          ),
        },
        {
          label: 'Font',
          keywords: 'typeface interface text',
          soon: true,
          control: <Segmented label="Font" value="inter" onChange={() => {}} options={[{ value: 'inter', label: 'Inter' }, { value: 'system', label: 'System' }, { value: 'serif', label: 'Serif' }]} />,
        },
        {
          label: 'Density',
          keywords: 'compact spacing comfortable',
          soon: true,
          control: <Segmented label="Density" value="comfortable" onChange={() => {}} options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} />,
        },
        {
          label: 'Deck style',
          keywords: 'cards boxes index card flashcard decks look',
          soon: true,
          control: <Segmented label="Deck style" value="flashcard" onChange={() => {}} options={[{ value: 'flashcard', label: 'Flashcard' }, { value: 'index', label: 'Index card' }, { value: 'list', label: 'List' }]} />,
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
      resets: ['testPrompt', 'testCount'],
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
      <header className="flex flex-wrap items-end gap-3">
        <h1 className="flex-1 basis-full text-3xl font-bold sm:basis-0">Settings</h1>
        <div ref={searchWrap} className="w-full sm:w-72">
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
                  className={`flex h-10 items-center border-l-2 px-3 text-sm ${
                    active === sec.id ? 'nav-active border-neutral-900 bg-neutral-100 font-semibold' : 'border-transparent text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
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
                      {r.group && r.group !== sec.rows[i - 1]?.group && <h3 className={`${groupLabel} ${i ? 'border-t' : ''}`}>{r.group}</h3>}
                      <div className={`${rowClass} ${i === sec.rows.length - 1 || (sec.rows[i + 1]?.group && sec.rows[i + 1].group !== r.group) ? 'border-b-0' : ''}`}>
                        <span className={r.soon ? 'text-neutral-500' : ''}>{r.label}</span>
                        {r.soon ? (
                          <span className="flex items-center gap-3">
                            <span className="border border-neutral-300 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Soon</span>
                            {/* Shown for its shape only: not focusable or clickable. */}
                            <span inert className="opacity-40">
                              {r.control}
                            </span>
                          </span>
                        ) : (
                          r.control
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
        <footer className="flex items-center justify-end gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
          <button type="button" onClick={() => setClearOpen(false)} className={`inline-flex items-center ${keycapClass}`}>
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              SAVED_KEYS.forEach((k) => localStorage.removeItem(k))
              location.reload()
            }}
            className={`h-8 ${keycapPrimaryClass}`}
          >
            Clear
          </button>
        </footer>
      </Modal>

      <Modal open={restoreError} onClose={() => setRestoreError(false)} title="Couldn’t restore" width="max-w-md">
        <p className="px-5 py-4 text-sm text-neutral-700">That file isn’t a flashcards backup. Choose a file made with Download.</p>
        <footer className="flex items-center justify-end gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
          <button type="button" onClick={() => setRestoreError(false)} className={`h-8 ${keycapPrimaryClass}`}>
            OK
          </button>
        </footer>
      </Modal>
    </div>
  )
}
