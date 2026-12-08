import { Link, useParams } from 'react-router-dom'
import { btnPrimary, btnSecondary, card, tag } from '../components/ui'
import { cardsForDeck, deckById } from '../data/sample'

const stats = [
  { label: 'Known', value: '[ # ]' },
  { label: 'Learning', value: '[ # ]' },
  { label: 'New', value: '[ # ]' },
  { label: 'Best test score', value: '[ % ]' },
]

export default function DeckDetail() {
  const deck = deckById(useParams().deckId)
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-600">
        <Link to="/decks" className="hover:underline">Decks</Link> / <span className="text-neutral-900">{deck.name}</span>
      </nav>

      <header className="flex flex-wrap items-start gap-4">
        <div className="min-w-72 flex-1">
          <h1 className="text-3xl font-bold">{deck.name}</h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Deck description goes here. {deck.cardCount} cards · created [date]
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className={tag}>{deck.tag}</span>
            <button type="button" className="rounded-full border border-dashed border-neutral-400 px-2 py-0.5 text-xs text-neutral-600">
              + tag
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/decks/${deck.id}/study`} className={btnPrimary}>Study</Link>
          <Link to={`/decks/${deck.id}/test`} className={btnSecondary}>Take a test</Link>
          <button type="button" className={btnSecondary}>Study options ▾</button>
          <button type="button" aria-label="More deck actions" className={`${btnSecondary} w-11 px-0`}>⋯</button>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`${card} px-4 py-3.5`}>
            <div className="text-xs text-neutral-600">{s.label}</div>
            <div className="mt-1 text-2xl font-bold">{s.value}</div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="flex-1 text-xl font-semibold">Cards</h2>
          <label className="flex h-10 w-full max-w-64 items-center rounded-lg border border-neutral-300 px-3 text-sm">
            <span className="sr-only">Filter cards</span>
            <input placeholder="Filter cards" className="min-w-0 flex-1 outline-none" />
          </label>
          <button type="button" className={`${btnSecondary} h-10 px-3`}>Type: All ▾</button>
          <button type="button" className={`${btnSecondary} h-10 px-3`}>Import / Export</button>
          <Link to={`/decks/${deck.id}/cards/new`} className={`${btnPrimary} h-10 px-3.5`}>+ Add card</Link>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-neutral-300 bg-neutral-100 px-3.5 py-2.5 text-sm">
          <span className="font-semibold">2 selected</span>
          {['Edit tags', 'Move to deck', 'Reset progress', 'Delete'].map((a) => (
            <button key={a} type="button" className={`${btnSecondary} h-8 px-2.5`}>{a}</button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-lg border border-neutral-300">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-600">
              <tr>
                <th className="w-8 px-3.5 py-3"><input type="checkbox" aria-label="Select all" /></th>
                <th className="px-3.5 py-3">Front</th>
                <th className="px-3.5 py-3">Back</th>
                <th className="px-3.5 py-3">Type</th>
                <th className="px-3.5 py-3">Tags</th>
                <th className="px-3.5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {cardsForDeck(deck.id).map((c) => (
                <tr key={c.front} className="border-t border-neutral-200 align-top">
                  <td className="px-3.5 py-3"><input type="checkbox" aria-label={`Select ${c.front}`} /></td>
                  <td className="px-3.5 py-3">{c.front}</td>
                  <td className="px-3.5 py-3 text-neutral-700">{c.back}</td>
                  <td className="px-3.5 py-3 text-neutral-600">{c.type}</td>
                  <td className="px-3.5 py-3 text-neutral-600">{c.tags}</td>
                  <td className="px-3.5 py-3 text-neutral-600">{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
