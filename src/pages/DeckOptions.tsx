import { useState } from 'react'
import { Link } from 'react-router-dom'
import DeckList from '../components/DeckList'
import { keycapPrimaryClass, keycapSurfaceClass } from '../components/Dropdown'
import Segmented from '../components/Segmented'
import { cardsForDeck, decks, type Deck } from '../data/sample'

// Temporary page for picking the Decks page layout. Same header as Decks; switch layouts below it.

type Layout = 'list' | 'boxes' | 'table' | 'preview'

const layouts: { value: Layout; label: string; note: string }[] = [
  { value: 'list', label: 'Current', note: 'Ruled list, in use today. For comparison.' },
  { value: 'boxes', label: 'A · Boxes', note: 'One square box per deck: name, counts, a known / learning / new bar, Study and Test along the bottom.' },
  { value: 'table', label: 'B · Table', note: 'Dense ledger with columns. Easiest to scan and compare many decks.' },
  { value: 'preview', label: 'C · Preview boxes', note: 'Boxes that show the first few terms, so you can recognise a deck by its content.' },
]

const quietKey = `${keycapSurfaceClass} inline-flex h-8 flex-none items-center active:translate-y-px active:border-b!`

/** Known / learning / new counts for a deck. */
function progress(d: Deck) {
  const cards = cardsForDeck(d.id)
  const known = cards.filter((c) => c.status === 'Known').length
  const learning = cards.filter((c) => c.status === 'Learning').length
  return { known, learning, fresh: cards.length - known - learning, total: cards.length }
}

/** Square stacked bar: known dark, learning mid, new empty. */
function ProgressBar({ deck }: { deck: Deck }) {
  const p = progress(deck)
  const pct = (n: number) => `${(n / Math.max(1, p.total)) * 100}%`
  return (
    <div
      role="img"
      aria-label={`${p.known} known, ${p.learning} learning, ${p.fresh} new`}
      className="flex h-1.5 w-full bg-neutral-200"
    >
      <span className="bg-neutral-800" style={{ width: pct(p.known) }} />
      <span className="bg-neutral-400" style={{ width: pct(p.learning) }} />
    </div>
  )
}

function Boxes() {
  return (
    <ul aria-label="Decks" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {decks.map((d) => {
        const p = progress(d)
        return (
          <li key={d.id} className="flex flex-col border border-neutral-300 bg-white hover:border-neutral-400">
            <Link to={`/decks/${d.id}`} className="group flex flex-1 flex-col gap-3 px-4 pt-4 pb-4">
              <span className="text-lg font-semibold leading-snug underline-offset-2 group-hover:underline">{d.name}</span>
              <span className="text-sm text-neutral-600">
                {d.cardCount} cards · studied {d.lastStudied}
              </span>
              <span className="mt-auto flex flex-col gap-1.5 pt-2">
                <ProgressBar deck={d} />
                <span className="text-xs text-neutral-600 tabular-nums">
                  {p.known} known · {p.learning} learning · {p.fresh} new
                </span>
              </span>
            </Link>
            <div className="flex gap-2 border-t border-neutral-200 bg-neutral-50 px-4 py-2.5">
              <Link to={`/decks/${d.id}/study`} aria-label={`Study ${d.name}`} className={quietKey}>
                Study
              </Link>
              <Link to={`/decks/${d.id}/test`} aria-label={`Test ${d.name}`} className="inline-flex h-8 items-center px-2 text-sm text-neutral-700 hover:bg-neutral-100">
                Test
              </Link>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Table() {
  const th = 'border-b border-neutral-300 bg-neutral-50 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-neutral-600'
  const td = 'border-b border-neutral-200 px-4 py-3'
  return (
    <div className="relative overflow-x-auto border border-neutral-300 bg-white">
      <table aria-label="Decks" className="w-full min-w-[560px] border-collapse text-sm [&_tr:last-child>td]:border-b-0">
        <thead>
          <tr>
            <th className={th}>Deck</th>
            <th className={`${th} text-right`}>Cards</th>
            <th className={`${th} w-48`}>Known</th>
            <th className={th}>Studied</th>
            <th className={th}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {decks.map((d) => {
            const p = progress(d)
            return (
              <tr key={d.id} className="hover:bg-neutral-50">
                <td className={td}>
                  <Link to={`/decks/${d.id}`} className="font-medium underline-offset-2 hover:underline">{d.name}</Link>
                </td>
                <td className={`${td} text-right tabular-nums`}>{d.cardCount}</td>
                <td className={td}>
                  <span className="flex items-center gap-2">
                    <ProgressBar deck={d} />
                    <span className="w-10 flex-none text-right text-neutral-600 tabular-nums">{Math.round((p.known / Math.max(1, p.total)) * 100)}%</span>
                  </span>
                </td>
                <td className={`${td} whitespace-nowrap text-neutral-600`}>{d.lastStudied}</td>
                <td className={`${td} text-right`}>
                  <Link to={`/decks/${d.id}/study`} aria-label={`Study ${d.name}`} className={quietKey}>
                    Study
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function PreviewBoxes() {
  return (
    <ul aria-label="Decks" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {decks.map((d) => {
        const cards = cardsForDeck(d.id)
        return (
          <li key={d.id} className="flex flex-col border border-neutral-300 bg-white hover:border-neutral-400">
            <Link to={`/decks/${d.id}`} className="group flex flex-1 flex-col">
              <span className="flex items-baseline justify-between gap-3 border-b border-neutral-300 px-4 py-3">
                <span className="font-semibold underline-offset-2 group-hover:underline">{d.name}</span>
                <span className="flex-none text-xs text-neutral-600 tabular-nums">{d.cardCount}</span>
              </span>
              {/* First three terms, ruled like the card list. */}
              <span className="flex flex-col">
                {cards.slice(0, 3).map((c) => (
                  <span key={c.id} className="truncate border-b border-neutral-200 px-4 py-2 text-sm text-neutral-700">
                    {c.front}
                  </span>
                ))}
                {cards.length > 3 && <span className="px-4 py-2 text-xs text-neutral-600">+{cards.length - 3} more</span>}
              </span>
            </Link>
            <div className="mt-auto flex items-center gap-2 border-t border-neutral-200 bg-neutral-50 px-4 py-2.5">
              <span className="flex-1 text-xs text-neutral-600">studied {d.lastStudied}</span>
              <Link to={`/decks/${d.id}/study`} aria-label={`Study ${d.name}`} className={quietKey}>
                Study
              </Link>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default function DeckOptions() {
  const [layout, setLayout] = useState<Layout>('boxes')
  const current = layouts.find((l) => l.value === layout)!
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3">
        <Segmented label="Layout" value={layout} onChange={setLayout} options={layouts.map(({ value, label }) => ({ value, label }))} />
        <p className="text-sm text-neutral-600">{current.note}</p>
      </div>
      <header className="flex flex-wrap items-end gap-2">
        <h1 className="flex-1 text-3xl font-bold">Decks</h1>
        <button type="button" className={`${keycapSurfaceClass} inline-flex h-11 items-center px-4 active:translate-y-px active:border-b!`}>
          Import
        </button>
        <button type="button" className={`h-11 px-5 ${keycapPrimaryClass}`}>+ New deck</button>
      </header>
      {layout === 'list' ? <DeckList /> : layout === 'boxes' ? <Boxes /> : layout === 'table' ? <Table /> : <PreviewBoxes />}
    </div>
  )
}
