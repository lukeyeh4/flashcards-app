import { useEffect, useRef, useState } from 'react'
import { keycapClass } from './Dropdown'
import DeckTreePicker, { leafIds, selectedCardIds } from './DeckTreePicker'
import { cardById, deckTree, flaggedCards, missedLastSession } from '../data/sample'

// Wireframe: picking decks/sections and the include filter is live (counts update);
// sorting, repetition and "Start session" don't build a session yet.

type Include = 'all' | 'unknown' | 'missed' | 'flagged'

const includeOptions: { value: Include; label: string; test: (id: string) => boolean }[] = [
  { value: 'all', label: 'All', test: () => true },
  { value: 'unknown', label: 'Not known', test: (id) => cardById.get(id)?.status !== 'Known' },
  { value: 'missed', label: 'Missed last time', test: (id) => missedLastSession.has(id) },
  { value: 'flagged', label: 'Flagged', test: (id) => flaggedCards.has(id) },
]

const sectionLabel = 'text-xs font-semibold uppercase tracking-wide text-neutral-600'
const field = 'h-8 border border-neutral-300 bg-white px-2 text-sm'

/** Dark keycap for the one primary action. */
const keycapPrimary =
  'inline-flex h-8 items-center border border-b-2 border-neutral-900 bg-neutral-800 px-3 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40'

export default function CustomSessionDialog({ open, onClose, deckId }: { open: boolean; onClose: () => void; deckId: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const startDeck = deckTree.find((n) => n.id === deckId)
  const [selected, setSelected] = useState(() => new Set(startDeck ? leafIds(startDeck) : []))
  const [include, setInclude] = useState<Include>('all')

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const test = includeOptions.find((o) => o.value === include)!.test
  const countCards = (ids: string[]) => ids.filter(test).length
  const total = countCards([...new Set(selectedCardIds(deckTree, selected))])

  return (
    <dialog
      ref={ref}
      aria-labelledby="custom-session-title"
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="modal m-auto w-[calc(100%-2rem)] max-w-lg border border-neutral-300 bg-white p-0 text-neutral-900"
    >
      <header className="flex items-center justify-between border-b border-neutral-300 px-5 py-3">
        <h2 id="custom-session-title" className="font-semibold">Custom study session</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-8 items-center justify-center text-neutral-600 hover:bg-neutral-100">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <section aria-labelledby="cs-decks" className="flex flex-col gap-3 border-b border-neutral-200 px-5 py-4">
        <h3 id="cs-decks" className={sectionLabel}>Decks</h3>
        {/* Include filter: joined square segments; it changes the counts in the tree below. */}
        <div role="group" aria-label="Include" className="flex">
          {includeOptions.map((o, i) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={include === o.value}
              onClick={() => setInclude(o.value)}
              className={`h-8 flex-1 whitespace-nowrap border border-neutral-300 px-2 text-xs ${i > 0 ? '-ml-px' : ''} ${
                include === o.value ? 'relative z-[1] border-b-2 border-neutral-400 bg-neutral-100 font-semibold' : 'text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <DeckTreePicker
          nodes={deckTree}
          selected={selected}
          onChange={setSelected}
          countCards={countCards}
          initiallyExpanded={startDeck ? [startDeck.id] : []}
        />
      </section>

      <div className="grid gap-4 px-5 py-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5">
          <span className={sectionLabel}>Sorting</span>
          <select className={field}>
            <option>Shuffled</option>
            <option>Deck order</option>
            <option>Weakest first</option>
            <option>Least recently studied</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={sectionLabel}>Repetition</span>
          <select className={field}>
            <option>Once through</option>
            <option>Repeat missed until correct</option>
            <option disabled>Spaced repetition (soon)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={sectionLabel}>Front</span>
          <select className={field}>
            <option>Term</option>
            <option>Definition</option>
          </select>
        </label>
      </div>

      <footer className="flex items-center gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
        <span className="flex-1 text-sm text-neutral-600" aria-live="polite">
          {total} {total === 1 ? 'card' : 'cards'} selected
        </span>
        <button type="button" onClick={onClose} className={`inline-flex items-center ${keycapClass}`}>Cancel</button>
        <button type="button" onClick={onClose} disabled={total === 0} className={keycapPrimary}>Start session</button>
      </footer>
    </dialog>
  )
}
