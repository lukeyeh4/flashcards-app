import { Link } from 'react-router-dom'
import { decks, type Deck } from '../data/sample'
import { keycapSurfaceClass } from './Dropdown'

// Decks as a ruled list (Tests page), same rhythm as CardList (see DESIGN.md › Deck list).
// Name opens the deck page; the action (Study by default) is a quiet keycap.

const actionKey = `${keycapSurfaceClass} inline-flex h-8 flex-none items-center active:translate-y-px active:border-b!`

export default function DeckList({
  meta = (d) => `${d.cardCount} cards · studied ${d.lastStudied}`,
  action = { label: 'Study', to: (d) => `/decks/${d.id}/study` },
}: {
  /** Secondary line under the name. */
  meta?: (deck: Deck) => string
  /** The quiet keycap on the right. */
  action?: { label: string; to: (deck: Deck) => string }
} = {}) {
  return (
    <ul aria-label="Decks" className="border border-neutral-300 bg-white">
      {decks.map((d) => (
        <li key={d.id} className="flex items-center gap-4 border-b border-neutral-200 px-4 py-3 last:border-b-0 hover:bg-neutral-50">
          <Link to={`/decks/${d.id}`} className="group flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-medium underline-offset-2 group-hover:underline">{d.name}</span>
            <span className="text-sm text-neutral-600">{meta(d)}</span>
          </Link>
          <Link to={action.to(d)} aria-label={`${action.label} ${d.name}`} className={actionKey}>
            {action.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
