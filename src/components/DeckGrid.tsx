import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ItemActionDialog, ItemMenu, type Action, type Item } from './ItemActions'
import { keycapSurfaceClass } from './Dropdown'
import { cardsForDeck, decksIn, decksUnder, foldersIn, type Deck, type Folder } from '../data/sample'

// Decks as boxes (see DESIGN.md › Deck grid). Folders first (tabbed, light fill), then decks; both square boxes.

const quietKey = `${keycapSurfaceClass} inline-flex h-8 flex-none items-center active:translate-y-px active:border-b!`
const box = 'group/box relative flex flex-col border border-neutral-300 bg-white hover:border-neutral-400'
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
      <span role="img" aria-label={`${p.known} known, ${p.learning} learning, ${p.fresh} new`} className="flex h-1.5 w-full bg-neutral-200">
        <span className="bg-neutral-800" style={{ width: pct(p.known) }} />
        <span className="bg-neutral-400" style={{ width: pct(p.learning) }} />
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
    <li className={`${box.replace('bg-white', 'bg-neutral-50')}`}>
      <span aria-hidden="true" className="absolute -top-3 -left-px h-3 w-24 border border-b-0 border-neutral-300 bg-neutral-50 group-hover/box:border-neutral-400" />
      <Link to={`/decks/folder/${folder.id}`} aria-label={`Folder ${folder.name}`} className="group flex flex-1 flex-col gap-3 p-4">
        {context && <span className="pr-8 text-xs text-neutral-600">{context}</span>}
        <span className="flex items-start gap-2 pr-8">
          <FolderIcon />
          <span className="text-lg font-semibold leading-snug underline-offset-2 group-hover:underline">{folder.name}</span>
        </span>
        <span className="text-sm text-neutral-600">{meta}</span>
        <span className="mt-auto pt-2">
          <Progress decks={all} />
        </span>
      </Link>
      <StudyStrip base={`/decks/folder/${folder.id}`} name={folder.name} className="border-neutral-200 bg-neutral-100" />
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
        <span className="pr-8 text-lg font-semibold leading-snug underline-offset-2 group-hover:underline">{deck.name}</span>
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

function FolderIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" className="mt-1 flex-none text-neutral-600">
      <path d="M3 5h7l2 3h9v11H3z" />
    </svg>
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
  /** Small line above each name, e.g. the containing folder while searching. */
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
  return (
    <>
      {/* Extra row gap + top padding leave room for folder tabs. */}
      <ul aria-label="Decks" className="grid gap-x-4 gap-y-7 pt-3 sm:grid-cols-2 xl:grid-cols-3">
        {folders.map((f) => (
          <FolderBox key={f.id} folder={f} context={context?.(f)} onAction={onAction} />
        ))}
        {decks.map((d) => (
          <DeckBox key={d.id} deck={d} context={context?.(d)} onAction={onAction} />
        ))}
      </ul>
      <ItemActionDialog item={target?.item ?? null} action={target?.action ?? 'rename'} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
