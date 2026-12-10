import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { menuItemClass, menuLabelClass } from '../components/Dropdown'

// Dev-only design switcher. Wrap any part of a page in <Variant id label options={{ Name: <El/>, … }}>.
// In production it renders the first option and nothing else. In dev:
// - Alt+V (or the floating "Variants" button) turns on pick mode: every Variant gets a dashed outline;
//   click one to choose its option from a menu.
// - The panel (button bottom right on every page) lists every Variant on the page, so you can set
//   combinations from one place.
// Choices persist in localStorage ('dev-variants').

const KEY = 'dev-variants'
const DEV = import.meta.env.DEV

type Registered = { id: string; label: string; names: string[] }
type Ctx = {
  choices: Record<string, string>
  choose: (id: string, name: string) => void
  picking: boolean
  register: (v: Registered) => () => void
}
const VariantsContext = createContext<Ctx | null>(null)
const RegistryContext = createContext<Registered[]>([])

function loadChoices(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function DevVariantsProvider({ children }: { children: ReactNode }) {
  // Production: no context, so every <Variant> renders its first option and the panel isn't built.
  return DEV ? <DevProvider>{children}</DevProvider> : <>{children}</>
}

function DevProvider({ children }: { children: ReactNode }) {
  const [choices, setChoices] = useState(loadChoices)
  const [picking, setPicking] = useState(false)
  const [registry, setRegistry] = useState<Registered[]>([])

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(choices)), [choices])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'KeyV') {
        e.preventDefault()
        setPicking((p) => !p)
      } else if (e.key === 'Escape') setPicking(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const choose = useCallback((id: string, name: string) => setChoices((c) => ({ ...c, [id]: name })), [])
  // Ref-counted: the same Variant can be on a page more than once (e.g. two deck grids).
  const counts = useRef(new Map<string, number>())
  const register = useCallback((v: Registered) => {
    counts.current.set(v.id, (counts.current.get(v.id) ?? 0) + 1)
    setRegistry((r) => [...r.filter((x) => x.id !== v.id), v])
    return () => {
      const n = (counts.current.get(v.id) ?? 1) - 1
      counts.current.set(v.id, n)
      if (n === 0) setRegistry((r) => r.filter((x) => x.id !== v.id))
    }
  }, [])
  const ctx = useMemo(() => ({ choices, choose, picking, register }), [choices, choose, picking, register])

  return (
    <VariantsContext.Provider value={ctx}>
      <RegistryContext.Provider value={registry}>
        {children}
        <Panel picking={picking} setPicking={setPicking} reset={() => setChoices({})} />
      </RegistryContext.Provider>
    </VariantsContext.Provider>
  )
}

/** Renders the chosen option (first by default). Dev adds the pick-mode outline and menu. */
export function Variant({ id, label, options }: { id: string; label: string; options: Record<string, ReactNode> }) {
  const names = Object.keys(options)
  const ctx = useContext(VariantsContext)
  const chosen = ctx && names.includes(ctx.choices[id]) ? ctx.choices[id] : names[0]
  const namesKey = names.join('|')
  const register = ctx?.register
  useEffect(() => register?.({ id, label, names: namesKey.split('|') }), [register, id, label, namesKey])

  const [menuOpen, setMenuOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ctx?.picking) setMenuOpen(false)
  }, [ctx?.picking])
  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setMenuOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menuOpen])

  if (!DEV || !ctx) return <>{options[names[0]]}</>

  return (
    <div
      ref={ref}
      data-variant={id}
      className={`relative ${ctx.picking ? 'cursor-pointer outline-2 outline-offset-4 outline-fuchsia-500 outline-dashed hover:outline-solid' : ''}`}
      onClickCapture={(e) => {
        if (!ctx.picking) return
        // In pick mode a click picks; it never reaches the design's own controls.
        if ((e.target as HTMLElement).closest('[data-variant-menu]')) return
        e.preventDefault()
        e.stopPropagation()
        setMenuOpen((o) => !o)
      }}
    >
      {ctx.picking && (
        <span className="absolute -top-7 right-0 z-20 bg-fuchsia-500 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-white">
          {label}: {chosen}
        </span>
      )}
      {menuOpen && (
        <div data-variant-menu role="menu" aria-label={label} className="absolute top-0 left-0 z-30 min-w-56 border border-neutral-300 bg-white">
          <div className={menuLabelClass}>{label}</div>
          {names.map((n) => (
            <button
              key={n}
              type="button"
              role="menuitemradio"
              aria-checked={n === chosen}
              onClick={() => {
                ctx.choose(id, n)
                setMenuOpen(false)
              }}
              className={menuItemClass}
            >
              {n}
              {n === chosen && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
      {options[chosen]}
    </div>
  )
}

/** A sitewide switch: the chosen option is a class list put on <html> (e.g. theme layers).
 *  Listed in the panel like any Variant; production uses the first option. Renders nothing. */
export function ClassVariant({ id, label, options }: { id: string; label: string; options: Record<string, string> }) {
  const names = Object.keys(options)
  const ctx = useContext(VariantsContext)
  const chosen = ctx && names.includes(ctx.choices[id]) ? ctx.choices[id] : names[0]
  const namesKey = names.join('|')
  const register = ctx?.register
  useEffect(() => register?.({ id, label, names: namesKey.split('|') }), [register, id, label, namesKey])
  const classes = options[chosen] ?? ''
  useEffect(() => {
    const list = classes.split(' ').filter(Boolean)
    document.documentElement.classList.add(...list)
    return () => document.documentElement.classList.remove(...list)
  }, [classes])
  return null
}

/** Floating dev panel: pick-mode toggle and every Variant on the page with its options. */
function Panel({ picking, setPicking, reset }: { picking: boolean; setPicking: (p: boolean) => void; reset: () => void }) {
  const registry = useContext(RegistryContext)
  const ctx = useContext(VariantsContext)!
  const [open, setOpen] = useState(false)

  const key = 'h-7 border border-neutral-300 px-2 text-xs'
  return (
    <div data-variant-menu className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2 text-neutral-900">
      {open && (
        <div className="w-80 border border-neutral-800 bg-white">
          <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50 px-3 py-2">
            <span className="flex-1 text-xs font-semibold uppercase tracking-wide text-neutral-600">Variants · dev</span>
            <button type="button" onClick={reset} className={`${key} bg-white hover:bg-neutral-100`}>
              Reset
            </button>
            <button
              type="button"
              aria-pressed={picking}
              onClick={() => setPicking(!picking)}
              className={`${key} ${picking ? 'border-fuchsia-500 bg-fuchsia-500 text-white' : 'bg-white hover:bg-neutral-100'}`}
            >
              Pick (Alt+V)
            </button>
          </div>
          {registry.length === 0 && <p className="px-3 py-3 text-sm text-neutral-600">No variants on this page.</p>}
          {[...registry]
            .sort((a, b) => a.label.localeCompare(b.label))
            .map((v) => {
              const chosen = v.names.includes(ctx.choices[v.id]) ? ctx.choices[v.id] : v.names[0]
              return (
                <div key={v.id} className="flex flex-col gap-1.5 border-b border-neutral-200 px-3 py-2.5 last:border-b-0">
                  <span className="text-sm font-medium">{v.label}</span>
                  <div className="flex flex-wrap">
                    {v.names.map((n, i) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={n === chosen}
                        onClick={() => ctx.choose(v.id, n)}
                        className={`${key} ${i ? '-ml-px' : ''} ${n === chosen ? 'relative z-[1] border-neutral-800 bg-neutral-800 text-white' : 'bg-white hover:bg-neutral-100'}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`h-8 border px-3 text-xs font-semibold ${picking ? 'border-fuchsia-500 bg-fuchsia-500 text-white' : 'border-neutral-800 bg-neutral-800 text-white hover:bg-neutral-700'}`}
      >
        Variants {registry.length}
      </button>
    </div>
  )
}
