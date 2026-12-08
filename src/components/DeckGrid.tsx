import { Link } from 'react-router-dom'
import { decks } from '../data/sample'
import { btnPrimary, btnSecondary, card, tag } from './ui'

export default function DeckGrid() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
      {decks.map((d) => (
        <article key={d.id} className={`${card} flex flex-col gap-2.5 p-4`}>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold">
              <Link to={`/decks/${d.id}`} className="hover:underline">
                {d.name}
              </Link>
            </h3>
            <button type="button" aria-label="Deck options" className="size-8 text-lg text-neutral-600">
              ⋯
            </button>
          </div>
          <p className="text-sm text-neutral-600">
            {d.cardCount} cards · studied {d.lastStudied}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <span className={tag}>{d.tag}</span>
          </div>
          <div className="mt-1.5 flex gap-2">
            <Link to={`/decks/${d.id}/study`} className={`${btnPrimary} h-10 flex-1`}>
              Study
            </Link>
            <Link to={`/decks/${d.id}/test`} className={`${btnSecondary} h-10 flex-1`}>
              Test
            </Link>
          </div>
        </article>
      ))}
      <button
        type="button"
        className="min-h-44 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 text-sm text-neutral-600 hover:bg-neutral-100"
      >
        + Create deck
      </button>
    </div>
  )
}
