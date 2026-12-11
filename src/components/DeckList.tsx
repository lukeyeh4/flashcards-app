import { Link } from 'react-router-dom'
import { decks, type Deck } from '../data/sample'
import { colorOf, deckPaint } from '../data/deckColors'

// Decks as a column of coloured tiles with one action each (Tests page). See DESIGN.md › Deck list.

export default function DeckList({
  meta = (d) => `${d.cardCount} cards`,
  action = { label: 'Study', to: (d) => `/decks/${d.id}/study` },
}: {
  /** Line under the name. */
  meta?: (deck: Deck) => string
  /** The key on the right. */
  action?: { label: string; to: (deck: Deck) => string }
} = {}) {
  return (
    <ul aria-label="Decks" className="flex flex-col gap-3">
      {decks.map((d) => {
        const p = deckPaint[colorOf(d)]
        return (
          <li
            key={d.id}
            className="flex items-center gap-4 rounded-[14px] py-3.5 pr-4 pl-5"
            style={{ background: `linear-gradient(170deg, ${p.face}, ${p.low})`, boxShadow: '0 3px 0 rgb(60 40 15 / 0.12), 0 8px 16px rgb(60 40 15 / 0.1)', color: '#2a241d' }}
          >
            <Link to={`/decks/${d.id}`} className="group flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[17px] font-extrabold group-hover:underline">{d.name}</span>
              <span className="text-sm font-semibold text-[#5e5244]">{meta(d)}</span>
            </Link>
            <Link to={action.to(d)} aria-label={`${action.label} ${d.name}`} className="key h-10 flex-none px-4 text-sm">
              {action.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
