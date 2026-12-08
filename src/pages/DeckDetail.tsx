import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CardList from '../components/CardList'
import Dropdown, { keycapOpenClass, keycapPrimaryClass, keycapSurfaceClass, menuItemClass } from '../components/Dropdown'
import { cardsForDeck, deckById } from '../data/sample'

// Deck page: title + one primary action (Study), real counts, then the cards. See DESIGN.md.

const pageKey = `${keycapSurfaceClass} inline-flex h-11 items-center px-4 active:translate-y-px active:border-b!`
const toolKey = `${keycapSurfaceClass} inline-flex h-8 items-center active:translate-y-px active:border-b!`
const statuses = ['New', 'Learning', 'Known'] as const

export default function DeckDetail() {
  const deck = deckById(useParams().deckId)
  const cards = cardsForDeck(deck.id)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [hideBacks, setHideBacks] = useState(false)

  const q = query.trim().toLowerCase()
  const shown = q ? cards.filter((c) => `${c.front} ${c.back}`.toLowerCase().includes(q)) : cards

  function toggle(id: string) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end gap-4">
        <div className="min-w-60 flex-1">
          <nav aria-label="Breadcrumb" className="mb-2 text-sm text-neutral-600">
            <Link to="/decks" className="hover:text-neutral-900">Decks</Link> /
          </nav>
          <h1 className="text-3xl font-bold">{deck.name}</h1>
        </div>
        <div className="flex gap-2">
          <Link to={`/decks/${deck.id}/test`} className={pageKey}>Practice test</Link>
          <Link to={`/decks/${deck.id}/study`} className={`h-11 px-5 ${keycapPrimaryClass}`}>Study</Link>
          <Dropdown
            label={<span aria-hidden="true">⋯</span>}
            ariaLabel="More deck actions"
            align="end"
            buttonClassName={`${keycapSurfaceClass} h-11 w-11 justify-center px-0!`}
          >
            {(close) =>
              ['Import / Export', 'Rename deck', 'Delete deck'].map((a) => (
                <button key={a} type="button" role="menuitem" aria-disabled="true" onClick={() => close()} className={menuItemClass}>
                  {a}
                  <span className="text-xs">Soon</span>
                </button>
              ))
            }
          </Dropdown>
        </div>
      </header>

      {/* Progress: joined square cells with real counts. */}
      <dl className="grid grid-cols-3 border border-neutral-300 bg-white">
        {statuses.map((s) => (
          <div key={s} className="border-l border-neutral-300 px-4 py-3 first:border-l-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-600">{s}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{cards.filter((c) => c.status === s).length}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="cards-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="cards-heading" className="w-full text-xl font-semibold sm:w-auto sm:flex-1">
            Cards <span className="font-normal text-neutral-600 tabular-nums">{cards.length}</span>
          </h2>
          <label className="flex h-8 min-w-0 flex-1 items-center gap-2 sm:w-64 sm:flex-none border border-neutral-300 bg-white px-2 text-sm">
            <span className="sr-only">Search cards</span>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-500">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search cards" className="min-w-0 flex-1 outline-none" />
          </label>
          <button type="button" aria-pressed={hideBacks} onClick={() => setHideBacks((h) => !h)} className={`${toolKey} ${hideBacks ? keycapOpenClass : ''}`}>
            Hide definitions
          </button>
          <Link to={`/decks/${deck.id}/cards/new`} className={toolKey}>+ Add card</Link>
        </div>

        {/* Bulk actions appear only while cards are selected. */}
        {selected.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 border border-neutral-300 bg-neutral-50 px-4 py-2 text-sm">
            <span className="flex-1 font-medium tabular-nums">{selected.size} selected</span>
            {['Move to deck', 'Reset progress', 'Delete'].map((a) => (
              <button key={a} type="button" className={toolKey}>{a}</button>
            ))}
            <button type="button" onClick={() => setSelected(new Set())} className="h-8 px-2 text-neutral-700 hover:bg-neutral-100">
              Clear
            </button>
          </div>
        )}
        <CardList
          cards={shown}
          hideBacks={hideBacks}
          inset="px-0"
          empty={`No cards match “${query}”.`}
          leading={(c) => (
            <input type="checkbox" aria-label={`Select ${c.front}`} checked={selected.has(c.id)} onChange={() => toggle(c.id)} className="size-4" />
          )}
        />
      </section>
    </div>
  )
}
