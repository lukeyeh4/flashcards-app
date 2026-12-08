import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ItemActionDialog, ItemMenu, type Action, type Item } from './ItemActions'
import { keycapSurfaceClass } from './Dropdown'
import { cardsForDeck, decksIn, decksUnder, foldersIn, type Deck, type Folder } from '../data/sample'

// Decks as boxes (see DESIGN.md › Deck grid). Folders first, then decks; both square boxes.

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

/** A folder: offset "stack" edge, its counts, combined progress, and what's inside. */
type OnAction = (item: Item, action: Action) => void

/** How folders stand apart from decks (being explored at /design/folders). */
export type FolderStyle = 'stack' | 'tab' | 'shaded' | 'rows'

const folderShell: Record<Exclude<FolderStyle, 'rows'>, string> = {
  // Offset second edge: a stack of decks.
  stack: 'bg-white shadow-[4px_4px_0_-1px_white,4px_4px_0_0_var(--color-neutral-300)]',
  // Square tab above the top-left edge, like a file folder; light fill.
  tab: 'bg-neutral-50',
  // Filled grey box against white deck boxes.
  shaded: 'bg-neutral-100 hover:bg-neutral-200/60',
}

/** Folder counts shared by every style. */
function folderInfo(folder: Folder) {
  const all = decksUnder(folder.id)
  const inside = [...foldersIn(folder.id).map((f) => f.name), ...decksIn(folder.id).map((d) => d.name)]
  const cards = all.reduce((n, d) => n + d.cardCount, 0)
  const meta = inside.length === 0 ? 'Empty' : `${all.length} ${all.length === 1 ? 'deck' : 'decks'} · ${cards} cards`
  return { all, inside, meta }
}

function FolderBox({
  folder,
  context,
  onAction,
  look = 'stack',
}: {
  folder: Folder
  context?: string
  onAction: OnAction
  look?: Exclude<FolderStyle, 'rows'>
}) {
  const { all, inside, meta } = folderInfo(folder)
  return (
    <li className={`${box.replace('bg-white', '')} ${folderShell[look]}`}>
      {look === 'tab' && (
        <span aria-hidden="true" className="absolute -top-3 -left-px h-3 w-24 border border-b-0 border-neutral-300 bg-neutral-50" />
      )}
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
      {inside.length > 0 && (
        <ul
          aria-label={`In ${folder.name}`}
          className={`border-t px-4 py-2 text-sm text-neutral-700 ${look === 'stack' ? 'border-neutral-200 bg-neutral-50' : 'border-neutral-300 bg-white'}`}
        >
          {inside.slice(0, 3).map((name) => (
            <li key={name} className="truncate py-0.5">{name}</li>
          ))}
          {inside.length > 3 && <li className="py-0.5 text-xs text-neutral-600">+{inside.length - 3} more</li>}
        </ul>
      )}
      <div className={corner}>
        <ItemMenu item={{ kind: 'folder', id: folder.id }} name={folder.name} onAction={(a) => onAction({ kind: 'folder', id: folder.id }, a)} />
      </div>
    </li>
  )
}

/** Folders as compact ruled rows above the deck boxes (style "rows"). */
function FolderRow({ folder, context, onAction }: { folder: Folder; context?: string; onAction: OnAction }) {
  const { all, meta } = folderInfo(folder)
  return (
    <li className="group/box relative flex items-center gap-4 border-b border-neutral-200 px-4 py-3 last:border-b-0 hover:bg-neutral-50">
      <Link to={`/decks/folder/${folder.id}`} aria-label={`Folder ${folder.name}`} className="group flex min-w-0 flex-1 items-start gap-3">
        <FolderIcon />
        <span className="flex min-w-0 flex-col gap-0.5">
          {context && <span className="text-xs text-neutral-600">{context}</span>}
          <span className="truncate font-medium underline-offset-2 group-hover:underline">{folder.name}</span>
          <span className="text-sm text-neutral-600">{meta}</span>
        </span>
      </Link>
      <span className="hidden w-40 flex-none sm:block">
        <Progress decks={all} />
      </span>
      <ItemMenu item={{ kind: 'folder', id: folder.id }} name={folder.name} onAction={(a) => onAction({ kind: 'folder', id: folder.id }, a)} />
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
      <div className="flex gap-2 border-t border-neutral-200 bg-neutral-50 px-4 py-2.5">
        <Link to={`/decks/${deck.id}/study`} aria-label={`Study ${deck.name}`} className={quietKey}>
          Study
        </Link>
        <Link to={`/decks/${deck.id}/test`} aria-label={`Test ${deck.name}`} className="inline-flex h-8 items-center px-2 text-sm text-neutral-700 hover:bg-neutral-100">
          Test
        </Link>
      </div>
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
  folderStyle = 'stack',
}: {
  folders: Folder[]
  decks: Deck[]
  /** Small line above each name, e.g. the containing folder while searching. */
  context?: (item: Folder | Deck) => string | undefined
  /** A folder's "New deck here…". */
  onNewDeckIn: (folderId: string) => void
  folderStyle?: FolderStyle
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
      {folderStyle === 'rows' && folders.length > 0 && (
        <ul aria-label="Folders" className="border border-neutral-300 bg-white">
          {folders.map((f) => (
            <FolderRow key={f.id} folder={f} context={context?.(f)} onAction={onAction} />
          ))}
        </ul>
      )}
      <ul aria-label="Decks" className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${folderStyle === 'tab' ? 'gap-y-7 pt-3' : ''}`}>
        {folderStyle !== 'rows' &&
          folders.map((f) => <FolderBox key={f.id} folder={f} context={context?.(f)} onAction={onAction} look={folderStyle} />)}
        {decks.map((d) => (
          <DeckBox key={d.id} deck={d} context={context?.(d)} onAction={onAction} />
        ))}
      </ul>
      <ItemActionDialog item={target?.item ?? null} action={target?.action ?? 'rename'} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
