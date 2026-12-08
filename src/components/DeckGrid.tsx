import { Link } from 'react-router-dom'
import { keycapSurfaceClass } from './Dropdown'
import { cardsForDeck, decksIn, decksUnder, foldersIn, type Deck, type Folder } from '../data/sample'

// Decks as boxes (see DESIGN.md › Deck grid). Folders first, then decks; both square boxes.

const quietKey = `${keycapSurfaceClass} inline-flex h-8 flex-none items-center active:translate-y-px active:border-b!`
const box = 'flex flex-col border border-neutral-300 bg-white hover:border-neutral-400'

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
function FolderBox({ folder, context }: { folder: Folder; context?: string }) {
  const all = decksUnder(folder.id)
  const inside = [...foldersIn(folder.id).map((f) => f.name), ...decksIn(folder.id).map((d) => d.name)]
  const cards = all.reduce((n, d) => n + d.cardCount, 0)
  return (
    <li className={`${box} shadow-[4px_4px_0_-1px_white,4px_4px_0_0_var(--color-neutral-300)]`}>
      <Link to={`/decks/folder/${folder.id}`} aria-label={`Folder ${folder.name}`} className="group flex flex-1 flex-col gap-3 p-4">
        {context && <span className="text-xs text-neutral-600">{context}</span>}
        <span className="flex items-start gap-2">
          <FolderIcon />
          <span className="text-lg font-semibold leading-snug underline-offset-2 group-hover:underline">{folder.name}</span>
        </span>
        <span className="text-sm text-neutral-600">
          {inside.length === 0 ? 'Empty' : `${all.length} ${all.length === 1 ? 'deck' : 'decks'} · ${cards} cards`}
        </span>
        <span className="mt-auto pt-2">
          <Progress decks={all} />
        </span>
      </Link>
      {inside.length > 0 && (
        <ul aria-label={`In ${folder.name}`} className="border-t border-neutral-200 bg-neutral-50 px-4 py-2 text-sm text-neutral-700">
          {inside.slice(0, 3).map((name) => (
            <li key={name} className="truncate py-0.5">{name}</li>
          ))}
          {inside.length > 3 && <li className="py-0.5 text-xs text-neutral-600">+{inside.length - 3} more</li>}
        </ul>
      )}
    </li>
  )
}

function DeckBox({ deck, context }: { deck: Deck; context?: string }) {
  return (
    <li className={box}>
      <Link to={`/decks/${deck.id}`} className="group flex flex-1 flex-col gap-3 p-4">
        {context && <span className="text-xs text-neutral-600">{context}</span>}
        <span className="text-lg font-semibold leading-snug underline-offset-2 group-hover:underline">{deck.name}</span>
        <span className="text-sm text-neutral-600">
          {deck.cardCount === 0 ? 'No cards yet' : `${deck.cardCount} cards · studied ${deck.lastStudied}`}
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
}: {
  folders: Folder[]
  decks: Deck[]
  /** Small line above each name, e.g. the containing folder while searching. */
  context?: (item: Folder | Deck) => string | undefined
}) {
  return (
    <ul aria-label="Decks" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {folders.map((f) => (
        <FolderBox key={f.id} folder={f} context={context?.(f)} />
      ))}
      {decks.map((d) => (
        <DeckBox key={d.id} deck={d} context={context?.(d)} />
      ))}
    </ul>
  )
}
