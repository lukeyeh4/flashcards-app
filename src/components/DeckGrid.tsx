import { useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ItemActionDialog, ItemMenu, type Action, type Item } from './ItemActions'
import { keycapSurfaceClass } from './Dropdown'
import { cardsForDeck, decksIn, decksUnder, foldersIn, type Deck, type Folder } from '../data/sample'
import { Variant } from '../dev/variants'

// Decks and folders (see DESIGN.md › Deck grid). Boxes is in use; Clean, Flush bar and Split are candidates,
// switchable in dev via the Variants panel (id `decks.layout`, so Home and Decks change together).

const quietKey = `${keycapSurfaceClass} inline-flex h-8 flex-none items-center active:translate-y-px active:border-b!`
const box = 'sheet group/box relative flex flex-col border border-neutral-300 bg-white hover:border-neutral-400'
/** Top-right corner slot for the box menu; names leave room for it. */
const corner = 'absolute right-2 top-2'

/** Known / learning / new counts over some decks. */
function progress(ds: Deck[]) {
  const cards = ds.flatMap((d) => cardsForDeck(d.id))
  const known = cards.filter((c) => c.status === 'Known').length
  const learning = cards.filter((c) => c.status === 'Learning').length
  return { known, learning, fresh: cards.length - known - learning, total: cards.length }
}

/** Square stacked bar: known dark, learning mid, new empty; counts underneath. */
function Progress({ decks }: { decks: Deck[] }) {
  const p = progress(decks)
  // Nothing to show until there are cards.
  if (p.total === 0) return null
  const pct = (n: number) => `${(n / Math.max(1, p.total)) * 100}%`
  return (
    <span className="flex flex-col gap-1.5">
      <span role="img" aria-label={`${p.known} known, ${p.learning} learning, ${p.fresh} new`} className="pencil flex h-1.5 w-full bg-track">
        <span className="bg-known" style={{ width: pct(p.known) }} />
        <span className="bg-learning" style={{ width: pct(p.learning) }} />
      </span>
      <span aria-hidden="true" className="text-xs text-neutral-600 tabular-nums">
        {p.known} known · {p.learning} learning · {p.fresh} new
      </span>
    </span>
  )
}

type OnAction = (item: Item, action: Action) => void

/** Folder counts. */
function folderInfo(folder: Folder) {
  const all = decksUnder(folder.id)
  const empty = foldersIn(folder.id).length + decksIn(folder.id).length === 0
  const cards = all.reduce((n, d) => n + d.cardCount, 0)
  const meta = empty ? 'Empty' : `${all.length} ${all.length === 1 ? 'deck' : 'decks'} · ${cards} cards`
  return { all, meta }
}

/** Study (quiet keycap) + Test along the bottom of a box; `base` is the deck or folder page path. */
function StudyStrip({ base, name, className }: { base: string; name: string; className: string }) {
  return (
    <div className={`flex gap-2 border-t px-4 py-2.5 ${className}`}>
      <Link to={`${base}/study`} aria-label={`Study ${name}`} className={quietKey}>
        Study
      </Link>
      <Link to={`${base}/test`} aria-label={`Test ${name}`} className="inline-flex h-8 items-center px-2 text-sm text-neutral-700 hover:bg-neutral-100">
        Test
      </Link>
    </div>
  )
}

/** A folder: square tab on its top-left edge (file-folder look), light fill, combined progress, Study + Test. */
function FolderBox({ folder, context, onAction }: { folder: Folder; context?: string; onAction: OnAction }) {
  const { all, meta } = folderInfo(folder)
  return (
    <li className={`manila ${box.replace('bg-white', 'bg-neutral-50')}`}>
      <span aria-hidden="true" className="manila absolute -top-3 -left-px h-3 w-24 border border-b-0 border-neutral-300 bg-neutral-50 group-hover/box:border-neutral-400" />
      <Link to={`/decks/folder/${folder.id}`} aria-label={`Folder ${folder.name}`} className="group flex flex-1 flex-col gap-3 p-4">
        {context && <span className="pr-8 text-xs text-neutral-600">{context}</span>}
        <span className="flex items-start gap-2 pr-8">
          <FolderIcon />
          <span className="font-display text-lg font-semibold leading-snug underline-offset-2 group-hover:underline">{folder.name}</span>
        </span>
        <span className="text-sm text-neutral-600">{meta}</span>
        <span className="mt-auto pt-2">
          <Progress decks={all} />
        </span>
      </Link>
      <StudyStrip base={`/decks/folder/${folder.id}`} name={folder.name} className="manila-dark border-neutral-200 bg-neutral-100" />
      <div className={corner}>
        <ItemMenu item={{ kind: 'folder', id: folder.id }} name={folder.name} onAction={(a) => onAction({ kind: 'folder', id: folder.id }, a)} />
      </div>
    </li>
  )
}

function DeckBox({ deck, context, onAction }: { deck: Deck; context?: string; onAction: OnAction }) {
  return (
    <li className={box}>
      <Link to={`/decks/${deck.id}`} className="group flex flex-1 flex-col gap-3 p-4">
        {context && <span className="pr-8 text-xs text-neutral-600">{context}</span>}
        <span className="pr-8 font-display text-lg font-semibold leading-snug underline-offset-2 group-hover:underline">{deck.name}</span>
        <span className="text-sm text-neutral-600">
          {deck.cardCount === 0 ? 'No cards yet' : `${deck.cardCount} cards · ${deck.lastStudied === 'never' ? 'not studied yet' : `studied ${deck.lastStudied}`}`}
        </span>
        <span className="mt-auto pt-2">
          <Progress decks={[deck]} />
        </span>
      </Link>
      <StudyStrip base={`/decks/${deck.id}`} name={deck.name} className="border-neutral-200 bg-neutral-50" />
      <div className={corner}>
        <ItemMenu item={{ kind: 'deck', id: deck.id }} name={deck.name} onAction={(a) => onAction({ kind: 'deck', id: deck.id }, a)} />
      </div>
    </li>
  )
}

function FolderIcon({ className = 'mt-1' }: { className?: string }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" className={`flex-none text-neutral-600 ${className}`}>
      <path d="M3 5h7l2 3h9v11H3z" />
    </svg>
  )
}

type LayoutProps = {
  folders: Folder[]
  decks: Deck[]
  context?: (item: Folder | Deck) => string | undefined
  onAction: OnAction
}

/** Boxes (in use): tabbed folder boxes, deck boxes with a Study / Test strip. */
function BoxesLayout({ folders, decks, context, onAction }: LayoutProps) {
  return (
    // Extra row gap + top padding leave room for folder tabs.
    <ul aria-label="Decks" className="grid gap-x-4 gap-y-7 pt-3 sm:grid-cols-2 xl:grid-cols-3">
      {folders.map((f) => (
        <FolderBox key={f.id} folder={f} context={context?.(f)} onAction={onAction} />
      ))}
      {decks.map((d) => (
        <DeckBox key={d.id} deck={d} context={context?.(d)} onAction={onAction} />
      ))}
    </ul>
  )
}

/** Thin known/learning/new bar, no counts. */
function MiniBar({ decks, className = '' }: { decks: Deck[]; className?: string }) {
  const p = progress(decks)
  const pct = (n: number) => `${(n / Math.max(1, p.total)) * 100}%`
  return (
    <span role="img" aria-label={`${p.known} known, ${p.learning} learning, ${p.fresh} new`} className={`pencil flex bg-track ${className}`}>
      <span className="bg-known" style={{ width: pct(p.known) }} />
      <span className="bg-learning" style={{ width: pct(p.learning) }} />
    </span>
  )
}

const plural = (n: number, word: string) => `${n} ${n === 1 ? word : `${word}s`}`

/** What every simple box needs, for a deck or a folder. */
type Entry = { item: Item; name: string; to: string; count: string; decks: Deck[]; context?: string }

function entries({ folders, decks, context }: Omit<LayoutProps, 'onAction'>): Entry[] {
  return [
    ...folders.map((f) => {
      const all = decksUnder(f.id)
      const empty = foldersIn(f.id).length + decksIn(f.id).length === 0
      const cards = all.reduce((n, d) => n + d.cardCount, 0)
      return { item: { kind: 'folder' as const, id: f.id }, name: f.name, to: `/decks/folder/${f.id}`, count: empty ? 'Empty' : `${plural(all.length, 'deck')} · ${plural(cards, 'card')}`, decks: all, context: context?.(f) }
    }),
    ...decks.map((d) => ({ item: { kind: 'deck' as const, id: d.id }, name: d.name, to: `/decks/${d.id}`, count: d.cardCount === 0 ? 'No cards yet' : plural(d.cardCount, 'card'), decks: [d], context: context?.(d) })),
  ]
}

type Look = 'clean' | 'flush' | 'split'

/** Surface treatments for the Clean look (dev exploration). Each gives deck and folder classes; folders keep a
 *  "stack" behind them in the same material. Motion is off under reduced motion. */
type Surface = 'flat' | 'keycap' | 'raised' | 'bevel' | 'soft' | 'tilt'
const motion = 'transition-[transform,box-shadow,border-color] duration-150 ease-out motion-reduce:transition-none motion-reduce:transform-none!'
const surfaces: Record<Surface, { deck: string; folder: string }> = {
  flat: {
    deck: 'border-neutral-300 hover:border-neutral-400',
    folder: 'border-neutral-300 hover:border-neutral-400 shadow-[6px_6px_0_-1px_var(--color-white),6px_6px_0_0_var(--color-neutral-300)] hover:shadow-[6px_6px_0_-1px_var(--color-white),6px_6px_0_0_var(--color-neutral-400)]',
  },
  // The app's keycap language: thick bottom edge that presses down.
  keycap: {
    deck: `border-neutral-300 border-b-4 hover:border-neutral-400 hover:-translate-y-px active:translate-y-0.5 active:border-b-2 ${motion}`,
    folder: `border-neutral-300 border-b-4 hover:border-neutral-400 hover:-translate-y-px active:translate-y-0.5 active:border-b-2 shadow-[6px_6px_0_-1px_var(--color-white),6px_6px_0_0_var(--color-neutral-300)] ${motion}`,
  },
  // Hard offset shadow (print / neo-brutal): lifts toward the cursor on hover, lands on press.
  raised: {
    deck: `border-neutral-800 shadow-[4px_4px_0_0_var(--color-neutral-800)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--color-neutral-800)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_0_var(--color-neutral-800)] ${motion}`,
    folder: `border-neutral-800 shadow-[4px_4px_0_0_var(--color-neutral-800),9px_9px_0_-1px_var(--color-white),9px_9px_0_0_var(--color-neutral-800)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--color-neutral-800),11px_11px_0_-1px_var(--color-white),11px_11px_0_0_var(--color-neutral-800)] active:translate-x-0.5 active:translate-y-0.5 ${motion}`,
  },
  // Classic bevel: light top-left inner edge, dark bottom-right, faint vertical gradient.
  bevel: {
    deck: `border-neutral-400 bg-linear-to-b from-white to-neutral-100 shadow-[inset_2px_2px_0_var(--color-white),inset_-2px_-2px_0_var(--color-neutral-300)] hover:from-neutral-50 active:shadow-[inset_-2px_-2px_0_var(--color-white),inset_2px_2px_0_var(--color-neutral-300)] ${motion}`,
    folder: `border-neutral-400 bg-linear-to-b from-white to-neutral-100 shadow-[inset_2px_2px_0_var(--color-white),inset_-2px_-2px_0_var(--color-neutral-300),6px_6px_0_-1px_var(--color-neutral-100),6px_6px_0_0_var(--color-neutral-400)] hover:from-neutral-50 ${motion}`,
  },
  // Soft depth: blurred two-layer shadow, rises on hover.
  soft: {
    deck: `border-neutral-200 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_4px_12px_rgb(0_0_0/0.06)] hover:-translate-y-1 hover:shadow-[0_2px_4px_rgb(0_0_0/0.08),0_14px_28px_rgb(0_0_0/0.10)] ${motion}`,
    folder: `border-neutral-200 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_4px_12px_rgb(0_0_0/0.06),6px_6px_0_-1px_var(--color-white),6px_6px_0_0_var(--color-neutral-200)] hover:-translate-y-1 hover:shadow-[0_2px_4px_rgb(0_0_0/0.08),0_14px_28px_rgb(0_0_0/0.10),6px_6px_0_-1px_var(--color-white),6px_6px_0_0_var(--color-neutral-300)] ${motion}`,
  },
  // 3D tilt toward the cursor (perspective transform set inline; shadow falls opposite the tilt).
  tilt: {
    deck: 'border-neutral-300 hover:border-neutral-400 transition-[transform,box-shadow] duration-100 ease-out will-change-transform',
    folder: 'border-neutral-300 hover:border-neutral-400 transition-[transform,box-shadow] duration-100 ease-out will-change-transform',
  },
}

const reducedMotion = () =>
  document.documentElement.classList.contains('reduce-motion') || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)

/** Inline transform + shadow for the tilt surface; `null` at rest. */
function useTilt(enabled: boolean, stacked: boolean) {
  const [tilt, setTilt] = useState<{ x: number; y: number } | null>(null)
  const ref = useRef<HTMLLIElement>(null)
  const rest = stacked ? '6px 6px 0 -1px var(--color-white), 6px 6px 0 0 var(--color-neutral-300)' : ''
  if (!enabled) return { ref, style: undefined, handlers: {} }
  const style: CSSProperties = tilt
    ? {
        transform: `perspective(900px) rotateX(${-tilt.y * 7}deg) rotateY(${tilt.x * 7}deg) translateZ(0) scale(1.02)`,
        boxShadow: [`${-tilt.x * 10}px ${-tilt.y * 10 + 12}px 24px rgb(0 0 0 / 0.12)`, rest].filter(Boolean).join(', '),
      }
    : { boxShadow: rest || undefined }
  return {
    ref,
    style,
    handlers: {
      onMouseMove: (ev: MouseEvent<HTMLLIElement>) => {
        if (reducedMotion()) return
        const r = ref.current!.getBoundingClientRect()
        // -0.5 … 0.5 from the box centre.
        setTilt({ x: (ev.clientX - r.left) / r.width - 0.5, y: (ev.clientY - r.top) / r.height - 0.5 })
      },
      onMouseLeave: () => setTilt(null),
    },
  }
}

/** Same size as the current boxes, fewer parts: name, count, bar, Study. `look` only changes the arrangement
 *  and how folders stand apart (clean: stacked edge; flush: tab + grey fill; split: "Folder" label). */
function SimpleBox({ e, look, surface = 'flat', onAction }: { e: Entry; look: Look; surface?: Surface; onAction: OnAction }) {
  const isFolder = e.item.kind === 'folder'
  const hasCards = e.decks.some((d) => d.cardCount > 0)
  const skin = look === 'clean' ? surfaces[surface][isFolder ? 'folder' : 'deck'] : 'border-neutral-300 hover:border-neutral-400'
  const fill = isFolder && look === 'flush' ? 'bg-neutral-50' : 'bg-white'
  const tilt = useTilt(look === 'clean' && surface === 'tilt', isFolder)
  const study = (
    <Link to={`${e.to}/study`} aria-label={`Study ${e.name}`} className={quietKey}>
      Study
    </Link>
  )
  return (
    <li ref={tilt.ref} style={tilt.style} {...tilt.handlers} className={`group/box relative flex min-h-48 flex-col border ${fill} ${skin}`}>
      {isFolder && look === 'flush' && (
        <span aria-hidden="true" className="manila absolute -top-3 -left-px h-3 w-24 border border-b-0 border-neutral-300 bg-neutral-50 group-hover/box:border-neutral-400" />
      )}
      <Link to={e.to} aria-label={isFolder ? `Folder ${e.name}` : undefined} className="group flex flex-1 flex-col gap-1 p-4">
        {e.context && <span className="pr-8 text-xs text-neutral-500">{e.context}</span>}
        {isFolder && look === 'split' && <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Folder</span>}
        <span className="pr-8 text-lg font-semibold leading-snug underline-offset-2 group-hover:underline">{e.name}</span>
        {look !== 'split' && <span className="text-sm text-neutral-600">{e.count}</span>}
      </Link>

      {look === 'clean' && (
        <div className="flex items-center gap-3 px-4 pb-4">
          {hasCards ? <MiniBar decks={e.decks} className="h-1.5 flex-1" /> : <span className="flex-1" />}
          {study}
        </div>
      )}
      {look === 'flush' && (
        <>
          <div className="flex gap-2 px-4 pb-4">
            {study}
            <Link to={`${e.to}/test`} aria-label={`Test ${e.name}`} className="inline-flex h-8 items-center px-2 text-sm text-neutral-700 hover:bg-neutral-100">
              Test
            </Link>
          </div>
          {hasCards && <MiniBar decks={e.decks} className="h-1" />}
        </>
      )}
      {look === 'split' && (
        <>
          {hasCards ? <MiniBar decks={e.decks} className="h-1" /> : <span className="h-px bg-neutral-200" />}
          <div className={`flex items-center gap-3 px-4 py-2.5 ${isFolder ? 'bg-neutral-100' : 'bg-neutral-50'}`}>
            <span className="flex-1 text-sm text-neutral-600">{e.count}</span>
            {study}
          </div>
        </>
      )}

      <div className={corner}>
        <ItemMenu item={e.item} name={e.name} onAction={(a) => onAction(e.item, a)} />
      </div>
    </li>
  )
}

function SimpleLayout({ look, surface, onAction, ...rest }: LayoutProps & { look: Look; surface?: Surface }) {
  // Flush folders have tabs above the box; clean folders a stacked edge to the bottom right.
  const gaps = look === 'flush' ? 'gap-x-4 gap-y-7 pt-3' : look === 'clean' ? (surface === 'raised' ? 'gap-6' : 'gap-x-5 gap-y-5') : 'gap-4'
  return (
    <ul aria-label="Decks" className={`grid sm:grid-cols-2 xl:grid-cols-3 ${gaps}`}>
      {entries(rest).map((e) => (
        <SimpleBox key={`${e.item.kind}:${e.item.id}`} e={e} look={look} surface={surface} onAction={onAction} />
      ))}
    </ul>
  )
}

/* ---------- Real-world flashcard explorations (dev variants) ---------- */

type Paper = 'mono' | 'classic'
/** Index-card stock: paper, header line, rules; divider (folder) card colour. */
const papers: Record<Paper, { paper: string; header: string; rule: string; divider: string; dividerEdge: string }> = {
  mono: { paper: 'var(--color-white)', header: 'var(--color-neutral-400)', rule: 'var(--color-neutral-200)', divider: 'var(--color-neutral-100)', dividerEdge: 'var(--color-neutral-300)' },
  classic: { paper: '#fffdf7', header: '#e7a3a3', rule: '#cddff0', divider: '#efe3c4', dividerEdge: '#d8c79e' },
}

/** Stable small number from an id, so each pile has its own (unchanging) messiness. */
function jitter(id: string, salt: number) {
  let h = salt * 31
  for (const ch of id) h = (h * 33 + ch.charCodeAt(0)) % 997
  return (h % 100) / 100 - 0.5 // -0.5 … 0.5
}

/** Cards peeking out behind the top card; more cards, taller pile (max 3). Fans out on hover. */
function Pile({ id, layers, paper, edge, rounded }: { id: string; layers: number; paper: string; edge: string; rounded: string }) {
  return (
    <>
      {Array.from({ length: layers }, (_, i) => {
        const n = layers - i // farthest first
        const rot = jitter(id, n) * 5
        const x = jitter(id, n + 7) * 8
        const y = n * 4
        return (
          <span
            key={n}
            aria-hidden="true"
            className={`absolute inset-0 border transition-transform duration-200 ease-out motion-reduce:transition-none ${rounded} [--fan:1] group-hover/card:[--fan:1.8]`}
            style={{
              background: paper,
              borderColor: edge,
              transform: `translate(calc(${x}px * var(--fan)), calc(${y}px * var(--fan))) rotate(calc(${rot}deg * var(--fan)))`,
            }}
          />
        )
      })}
    </>
  )
}

const pileLayers = (cards: number) => (cards === 0 ? 0 : Math.min(3, 1 + Math.floor(cards / 4)))

/** Index card: a pile of ruled 5×3 cards. Name on the header line, count on the first rule, bar + Study at the foot.
 *  Folders are a tabbed divider card in front of their pile; the tab says how many decks. */
function IndexCard({ e, paper, onAction }: { e: Entry; paper: Paper; onAction: OnAction }) {
  const p = papers[paper]
  const isFolder = e.item.kind === 'folder'
  const cards = e.decks.reduce((n, d) => n + d.cardCount, 0)
  const hasCards = cards > 0
  const face = isFolder ? p.divider : p.paper
  const edge = isFolder ? p.dividerEdge : 'var(--color-neutral-300)'
  const HEADER = 52 // px from the top to the header line
  return (
    <li className={`group/card relative aspect-[5/3] min-h-48 ${isFolder ? 'mt-5' : ''}`}>
      <Pile id={e.item.id} layers={isFolder ? 2 : pileLayers(cards)} paper={p.paper} edge="var(--color-neutral-300)" rounded="rounded-md" />
      <div
        className="absolute inset-0 flex flex-col rounded-md border shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition-transform duration-200 ease-out group-hover/card:-translate-y-1 group-hover/card:shadow-[0_6px_14px_rgb(0_0_0/0.10)] motion-reduce:transition-none"
        style={{ background: face, borderColor: edge }}
      >
        {isFolder && (
          // Divider tab, attached to the top edge.
          <span
            aria-hidden="true"
            className="absolute -top-5 left-4 flex h-5 items-center rounded-t-md border border-b-0 px-3 text-[11px] font-semibold uppercase tracking-wide text-neutral-600"
            style={{ background: face, borderColor: edge }}
          >
            {e.count.split(' · ')[0]}
          </span>
        )}
        {/* Header line + rules (dividers are plain card stock, like real ones). */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0" style={{ top: HEADER, height: 2, background: p.header }} />
        {!isFolder && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0"
            style={{ top: HEADER + 2, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 23px, ${p.rule} 23px 24px)` }}
          />
        )}
        <Link to={e.to} aria-label={isFolder ? `Folder ${e.name}` : undefined} className="group relative flex flex-1 flex-col px-4">
          <span className="flex h-[52px] items-end pr-8 pb-2">
            <span className="truncate text-lg font-semibold underline-offset-2 group-hover:underline">{e.name}</span>
          </span>
          <span className="flex h-6 items-end text-sm leading-6 text-neutral-600">{isFolder ? (e.count.split(' · ')[1] ?? '') : e.count}</span>
          {e.context && <span className="flex h-6 items-end text-xs leading-6 text-neutral-500">{e.context}</span>}
        </Link>
        <div className="relative flex items-center gap-3 px-4 pb-3">
          {hasCards ? <MiniBar decks={e.decks} className="h-1.5 flex-1" /> : <span className="flex-1" />}
          <Link to={`${e.to}/study`} aria-label={`Study ${e.name}`} className={quietKey}>
            Study
          </Link>
        </div>
        <div className={corner}>
          <ItemMenu item={e.item} name={e.name} onAction={(a) => onAction(e.item, a)} />
        </div>
      </div>
    </li>
  )
}

function IndexCardLayout({ paper, onAction, ...rest }: LayoutProps & { paper: Paper }) {
  return (
    <ul aria-label="Decks" className="grid gap-x-8 gap-y-10 pt-2 pb-4 sm:grid-cols-2 xl:grid-cols-3">
      {entries(rest).map((e) => (
        <IndexCard key={`${e.item.kind}:${e.item.id}`} e={e} paper={paper} onAction={onAction} />
      ))}
    </ul>
  )
}

/** Flip card: the front is just the name, like the study flashcard (rounded-2xl, shadow-sm). Hover or focus turns it
 *  over to the back: count, progress, Study / Test. Folders show a pile behind and a "Folder" tab. */
function FlipCard({ e, onAction }: { e: Entry; onAction: OnAction }) {
  const isFolder = e.item.kind === 'folder'
  const cards = e.decks.reduce((n, d) => n + d.cardCount, 0)
  const face = 'absolute inset-0 flex flex-col rounded-2xl border border-neutral-300 bg-white shadow-sm backface-hidden'
  return (
    <li className={`group/card relative aspect-[5/3] min-h-48 perspective-[1200px] ${isFolder ? 'mt-5' : ''}`}>
      <Pile id={e.item.id} layers={isFolder ? 2 : pileLayers(cards)} paper="var(--color-white)" edge="var(--color-neutral-300)" rounded="rounded-2xl" />
      <div className="absolute inset-0 transform-3d transition-transform duration-500 ease-out group-hover/card:rotate-y-180 group-focus-within/card:rotate-y-180 motion-reduce:transition-none">
        {/* Front: only the name. */}
        <Link to={e.to} aria-label={isFolder ? `Folder ${e.name}` : e.name} className={`${face} items-center justify-center p-6 text-center`}>
          {isFolder && (
            <span aria-hidden="true" className="absolute -top-5 left-6 flex h-5 items-center rounded-t-lg border border-b-0 border-neutral-300 bg-white px-3 text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
              Folder
            </span>
          )}
          {e.context && <span className="mb-1 text-xs text-neutral-500">{e.context}</span>}
          <span className="text-2xl font-medium leading-snug">{e.name}</span>
        </Link>
        {/* Back: the details. */}
        <div className={`${face} rotate-y-180 justify-between p-5`}>
          <Link to={e.to} tabIndex={-1} className="pr-8 font-semibold underline-offset-2 hover:underline">
            {e.name}
          </Link>
          <span className="text-2xl font-semibold tabular-nums">{e.count}</span>
          <div className="flex items-center gap-3">
            {cards > 0 ? <MiniBar decks={e.decks} className="h-1.5 flex-1" /> : <span className="flex-1" />}
            <Link to={`${e.to}/study`} aria-label={`Study ${e.name}`} className={quietKey}>
              Study
            </Link>
            <Link to={`${e.to}/test`} aria-label={`Test ${e.name}`} className="inline-flex h-8 items-center px-2 text-sm text-neutral-700 hover:bg-neutral-100">
              Test
            </Link>
          </div>
          <div className="absolute top-2 right-2">
            <ItemMenu item={e.item} name={e.name} onAction={(a) => onAction(e.item, a)} />
          </div>
        </div>
      </div>
    </li>
  )
}

function FlipCardLayout({ onAction, ...rest }: LayoutProps) {
  return (
    <ul aria-label="Decks" className="grid gap-x-8 gap-y-10 pt-2 pb-4 sm:grid-cols-2 xl:grid-cols-3">
      {entries(rest).map((e) => (
        <FlipCard key={`${e.item.kind}:${e.item.id}`} e={e} onAction={onAction} />
      ))}
    </ul>
  )
}

/** Flashcard (F1 + F3): the study flashcard's look (rounded-2xl, shadow-sm, name large and centred) on a pile of
 *  cards that fans out while the top card lifts on hover. No flip, no tab, no progress bar. Count + Study at the
 *  foot. Folders: light grey card, always a pile. */
function Flashcard({ e, onAction }: { e: Entry; onAction: OnAction }) {
  const isFolder = e.item.kind === 'folder'
  const cards = e.decks.reduce((n, d) => n + d.cardCount, 0)
  const layers = isFolder ? 3 : pileLayers(cards)
  return (
    <li className="group/card relative aspect-[5/3] min-h-48">
      <Pile id={e.item.id} layers={layers} paper={isFolder ? 'var(--color-manila, var(--color-neutral-50))' : 'var(--color-white)'} edge={isFolder ? 'var(--color-manila-edge, var(--color-neutral-300))' : 'var(--color-neutral-300)'} rounded="rounded-2xl" />
      <div
        className={`absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-neutral-300 shadow-sm transition-[transform,box-shadow] duration-200 ease-out group-hover/card:-translate-y-1 group-hover/card:shadow-[0_8px_18px_rgb(0_0_0/0.10)] motion-reduce:transition-none ${isFolder ? 'bg-neutral-50' : 'bg-white'}`}
      >
        <Link to={e.to} aria-label={isFolder ? `Folder ${e.name}` : undefined} className="flex flex-1 flex-col items-center justify-center px-8 pt-6 text-center">
          {e.context && <span className="mb-1 text-xs text-neutral-500">{e.context}</span>}
          <span className="font-display text-xl font-medium leading-snug text-balance sm:text-2xl">{keepRanges(e.name)}</span>
        </Link>
        <div className="flex items-center gap-3 px-4 pb-4">
          <span className="flex-1 text-sm text-neutral-500">{e.count}</span>
          <Link to={`${e.to}/study`} aria-label={`Study ${e.name}`} className={quietKey}>
            Study
          </Link>
        </div>
        <div className={corner}>
          <ItemMenu item={e.item} name={e.name} onAction={(a) => onAction(e.item, a)} />
        </div>
      </div>
    </li>
  )
}

function FlashcardLayout({ onAction, ...rest }: LayoutProps) {
  return (
    <ul aria-label="Decks" className="grid gap-x-8 gap-y-10 pt-2 pb-4 sm:grid-cols-2 xl:grid-cols-3">
      {entries(rest).map((e) => (
        <Flashcard key={`${e.item.kind}:${e.item.id}`} e={e} onAction={onAction} />
      ))}
    </ul>
  )
}

/* ---------- F5 / F6: chrome folded into the card ---------- */

/** Keeps number ranges like "1–3" on one line (word joiners around the dash), and a " · " with the words before it. */
const keepRanges = (name: string) => name.replace(/(\d)\s?–\s?(\d)/g, '$1\u2060–\u2060$2').replace(/ · /g, '\u00a0· ')

/** Right-click (or long-press, where the browser sends contextmenu) opens the card's menu at the pointer. */
function useContextMenu() {
  const [openAt, setOpenAt] = useState<{ x: number; y: number; key: number } | null>(null)
  return {
    openAt,
    onContextMenu: (ev: MouseEvent) => {
      ev.preventDefault()
      setOpenAt({ x: ev.clientX, y: ev.clientY, key: Date.now() })
    },
  }
}

/** Card shell shared by F5/F6: pile, lift on hover, name centred, hidden ⋯ menu. */
function CardShell({
  e,
  onAction,
  href,
  hrefLabel,
  hrefTitle,
  first,
  children,
  cardClass = '',
  liftClass = '',
}: {
  e: Entry
  onAction: OnAction
  /** Where clicking the card goes. */
  href: string
  hrefLabel: string
  hrefTitle?: string
  first: { label: string; run: () => void }
  children?: React.ReactNode
  /** Extra classes on the top card (e.g. a clipped corner). */
  cardClass?: string
  /** Extra classes on the lifting wrapper. */
  liftClass?: string
}) {
  const isFolder = e.item.kind === 'folder'
  const cards = e.decks.reduce((n, d) => n + d.cardCount, 0)
  const menu = useContextMenu()
  return (
    <li className="group/card relative aspect-[5/3] min-h-48" onContextMenu={menu.onContextMenu}>
      <Pile id={e.item.id} layers={isFolder ? 3 : pileLayers(cards)} paper={isFolder ? 'var(--color-manila, var(--color-neutral-50))' : 'var(--color-white)'} edge={isFolder ? 'var(--color-manila-edge, var(--color-neutral-300))' : 'var(--color-neutral-300)'} rounded="rounded-2xl" />
      <div className={`absolute inset-0 transition-[transform,filter] duration-200 ease-out group-hover/card:-translate-y-1 motion-reduce:transition-none ${liftClass}`}>
        <div className={`absolute inset-0 rounded-2xl border border-neutral-300 ${isFolder ? 'manila bg-neutral-50' : 'ruled-top bg-white'} ${cardClass}`}>
          <Link
            to={href}
            aria-label={hrefLabel}
            title={hrefTitle}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl px-10 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            {e.context && <span className="mb-1 text-xs text-neutral-500">{e.context}</span>}
            <span className="font-display text-xl font-medium leading-snug text-balance sm:text-2xl">{keepRanges(e.name)}</span>
          </Link>
          <div className="absolute top-2 right-2">
            <ItemMenu item={e.item} name={e.name} icon="more" hidden first={first} openAt={menu.openAt} onAction={(a) => onAction(e.item, a)} />
          </div>
        </div>
        {children}
      </div>
    </li>
  )
}

/** F5 · Click to study: the whole card starts studying (decks); folders open, like opening a box.
 *  Open deck / Study folder moves into the ⋯ menu (also right-click). */
function StudyCard({ e, onAction }: { e: Entry; onAction: OnAction }) {
  const navigate = useNavigate()
  const isFolder = e.item.kind === 'folder'
  return (
    <CardShell
      e={e}
      onAction={onAction}
      href={isFolder ? e.to : `${e.to}/study`}
      hrefLabel={isFolder ? `Open folder ${e.name}` : `Study ${e.name}`}
      hrefTitle={isFolder ? undefined : 'Study'}
      first={isFolder ? { label: 'Study folder', run: () => navigate(`${e.to}/study`) } : { label: 'Open deck', run: () => navigate(e.to) }}
      liftClass="group-hover/card:drop-shadow-[0_8px_12px_rgb(0_0_0/0.10)] drop-shadow-[0_1px_1px_rgb(0_0_0/0.05)]"
    />
  )
}

/** F6 · Dog-ear: the card opens its page; the folded bottom-right corner starts studying. The fold grows on hover (no icon). */
function DogEarCard({ e, onAction }: { e: Entry; onAction: OnAction }) {
  const navigate = useNavigate()
  const isFolder = e.item.kind === 'folder'
  // The top card is clipped along the fold, so the pile shows through the corner; drop-shadow follows the clip.
  const clip = '[clip-path:polygon(0_0,100%_0,100%_calc(100%-28px),calc(100%-28px)_100%,0_100%)] group-hover/card:[clip-path:polygon(0_0,100%_0,100%_calc(100%-44px),calc(100%-44px)_100%,0_100%)] transition-[clip-path] duration-200 ease-out motion-reduce:transition-none'
  return (
    <CardShell
      e={e}
      onAction={onAction}
      href={e.to}
      hrefLabel={isFolder ? `Open folder ${e.name}` : `Open ${e.name}`}
      first={{ label: isFolder ? 'Study folder' : 'Study', run: () => navigate(`${e.to}/study`) }}
      cardClass={clip}
      liftClass="group-hover/card:drop-shadow-[0_8px_12px_rgb(0_0_0/0.10)] drop-shadow-[0_1px_1px_rgb(0_0_0/0.05)]"
    >
      {/* The folded-over flap: upper-left half of the corner square, creased along the diagonal. */}
      <Link
        to={`${e.to}/study`}
        aria-label={`Study ${e.name}`}
        title="Study"
        className="absolute right-0 bottom-0 size-7 border-t border-l border-neutral-300 transition-[width,height] duration-200 ease-out group-hover/card:size-11 focus-visible:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 motion-reduce:transition-none"
        style={{ background: 'linear-gradient(to bottom right, var(--color-neutral-100) calc(50% - 0.5px), var(--color-neutral-300) calc(50% - 0.5px) calc(50% + 0.5px), transparent calc(50% + 0.5px))' }}
      />
    </CardShell>
  )
}

/* ---------- S · Stationery: dog-ear decks + manila folders ---------- */

/** A plain manila folder: back panel with a tab, deck sheets peeking out, front panel with the name.
 *  Hover slides the sheets up a little. Click opens; ⋯ / right-click has Study folder and the rest. */
function ManilaFolder({ e, onAction }: { e: Entry; onAction: OnAction }) {
  const navigate = useNavigate()
  const menu = useContextMenu()
  // Paper peeking out of the folder: one sheet per deck, at most 3 (none when empty).
  const sheets = Math.min(3, e.decks.length)
  const back = 'var(--color-manila-dark, var(--color-neutral-100))'
  const front = 'var(--color-manila, var(--color-neutral-50))'
  const edge = 'var(--color-manila-edge, var(--color-neutral-300))'
  return (
    <li className="group/card relative aspect-[5/3] min-h-48" onContextMenu={menu.onContextMenu}>
      {/* Back panel + tab. */}
      <span aria-hidden="true" className="absolute top-0 left-0 h-5 w-2/5 rounded-t-lg border border-b-0" style={{ background: back, borderColor: edge }} />
      <span aria-hidden="true" className="absolute inset-x-0 top-4 bottom-0 rounded-lg rounded-tl-none border" style={{ background: back, borderColor: edge }} />
      {/* Deck sheets. */}
      {Array.from({ length: sheets }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-2 border border-neutral-300 bg-white transition-transform duration-200 ease-out group-hover/card:-translate-y-1.5 motion-reduce:transition-none"
          style={{ top: `${1.75 + i * 0.3}rem`, left: `${0.75 + i * 0.6}rem`, right: `${1.25 - i * 0.35}rem`, rotate: `${jitter(e.item.id, i) * 2}deg` }}
        />
      ))}
      {/* Front panel. */}
      <div className="sheet absolute inset-x-0 top-9 bottom-0 rounded-lg border" style={{ background: front, borderColor: edge }}>
        <Link
          to={e.to}
          aria-label={`Open folder ${e.name}`}
          className="absolute inset-0 flex flex-col items-center justify-center rounded-lg px-10 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {e.context && <span className="mb-1 text-xs text-neutral-600">{e.context}</span>}
          <span className="font-display text-xl font-medium leading-snug text-balance sm:text-2xl">{keepRanges(e.name)}</span>
        </Link>
        <div className="absolute top-2 right-2">
          <ItemMenu item={e.item} name={e.name} icon="more" hidden first={{ label: 'Study folder', run: () => navigate(`${e.to}/study`) }} openAt={menu.openAt} onAction={(a) => onAction(e.item, a)} />
        </div>
      </div>
    </li>
  )
}

/** Stationery grid item: decks are dog-ear cards (F6), folders are manila folders. */
function StationeryItem({ e, onAction }: { e: Entry; onAction: OnAction }) {
  return e.item.kind === 'folder' ? <ManilaFolder e={e} onAction={onAction} /> : <DogEarCard e={e} onAction={onAction} />
}

function CardGrid({ Card, onAction, ...rest }: LayoutProps & { Card: typeof StudyCard }) {
  return (
    <ul aria-label="Decks" className="grid gap-x-8 gap-y-10 pt-2 pb-4 sm:grid-cols-2 xl:grid-cols-3">
      {entries(rest).map((e) => (
        <Card key={`${e.item.kind}:${e.item.id}`} e={e} onAction={onAction} />
      ))}
    </ul>
  )
}

export default function DeckGrid({
  folders,
  decks,
  context,
  onNewDeckIn,
}: {
  folders: Folder[]
  decks: Deck[]
  /** Shown with each name, e.g. the containing folder while searching. */
  context?: (item: Folder | Deck) => string | undefined
  /** A folder's "New deck here…". */
  onNewDeckIn: (folderId: string) => void
}) {
  // The box whose Rename / Move / Delete dialog is showing (kept while it fades out).
  const [target, setTarget] = useState<{ item: Item; action: Exclude<Action, 'new-deck'> } | null>(null)
  const [open, setOpen] = useState(false)
  const onAction: OnAction = (item, action) => {
    if (action === 'new-deck') return onNewDeckIn(item.id)
    setTarget({ item, action })
    setOpen(true)
  }
  const props = { folders, decks, context, onAction }
  return (
    <>
      <Variant
        id="decks.layout"
        label="Decks & folders"
        options={{
          'S · Stationery': <CardGrid Card={StationeryItem} {...props} />,
          'Boxes (current)': <BoxesLayout {...props} />,
          'F5 · Click to study': <CardGrid Card={StudyCard} {...props} />,
          'F6 · Dog-ear': <CardGrid Card={DogEarCard} {...props} />,
          'F4 · Flashcard': <FlashcardLayout {...props} />,
          'F1 · Index card': <IndexCardLayout paper="mono" {...props} />,
          'F2 · Index card (classic)': <IndexCardLayout paper="classic" {...props} />,
          'F3 · Flip card': <FlipCardLayout {...props} />,
          'A · Clean': <SimpleLayout look="clean" {...props} />,
          'A1 · Keycap edge': <SimpleLayout look="clean" surface="keycap" {...props} />,
          'A2 · Raised (hard shadow)': <SimpleLayout look="clean" surface="raised" {...props} />,
          'A3 · Bevel': <SimpleLayout look="clean" surface="bevel" {...props} />,
          'A4 · Soft lift': <SimpleLayout look="clean" surface="soft" {...props} />,
          'A5 · 3D tilt': <SimpleLayout look="clean" surface="tilt" {...props} />,
          'B · Flush bar': <SimpleLayout look="flush" {...props} />,
          'C · Split': <SimpleLayout look="split" {...props} />,
        }}
      />
      <ItemActionDialog item={target?.item ?? null} action={target?.action ?? 'rename'} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
