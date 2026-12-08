import { useEffect, useRef, useState } from 'react'
import { keycapClass } from './Dropdown'
import DeckTreePicker, { leafIds, selectedCardIds } from './DeckTreePicker'
import Select, { type SelectOption } from './Select'
import { cardById, deckTree, flaggedCards, missedLastSession } from '../data/sample'
import { shuffled } from '../study/session'

// Builds a study session from decks/sections + include filter, ordered by Sorting.

export type Front = 'term' | 'definition'
export type SessionConfig = { ids: string[]; front: Front; repeatMissed: boolean }

type Sorting = 'shuffled' | 'deck' | 'weakest' | 'recent'
type Repetition = 'once' | 'repeat-missed' | 'spaced'

const sortingOptions: SelectOption<Sorting>[] = [
  { value: 'shuffled', label: 'Shuffled' },
  { value: 'deck', label: 'Deck order' },
  { value: 'weakest', label: 'Weakest first' },
  { value: 'recent', label: 'Least recently studied', disabled: true },
]
const repetitionOptions: SelectOption<Repetition>[] = [
  { value: 'once', label: 'Once through' },
  { value: 'repeat-missed', label: 'Repeat missed until correct' },
  { value: 'spaced', label: 'Spaced repetition', disabled: true },
]
const frontOptions: SelectOption<Front>[] = [
  { value: 'term', label: 'Term' },
  { value: 'definition', label: 'Definition' },
]

/** Lower = weaker: missed last time, then still learning, then new, then known. */
function weakness(id: string): number {
  if (missedLastSession.has(id)) return 0
  const status = cardById.get(id)?.status
  return status === 'Learning' ? 1 : status === 'New' ? 2 : 3
}

function sortIds(ids: string[], sorting: Sorting): string[] {
  if (sorting === 'shuffled') return shuffled(ids)
  if (sorting === 'weakest') return [...ids].sort((a, b) => weakness(a) - weakness(b))
  return ids
}

type Include = 'all' | 'unknown' | 'missed' | 'flagged'

const includeOptions: { value: Include; label: string; test: (id: string) => boolean }[] = [
  { value: 'all', label: 'All', test: () => true },
  { value: 'unknown', label: 'Not known', test: (id) => cardById.get(id)?.status !== 'Known' },
  { value: 'missed', label: 'Missed last time', test: (id) => missedLastSession.has(id) },
  { value: 'flagged', label: 'Flagged', test: (id) => flaggedCards.has(id) },
]

const sectionLabel = 'text-xs font-semibold uppercase tracking-wide text-neutral-600'

/** Dark keycap for the one primary action. */
const keycapPrimary =
  'inline-flex h-8 items-center border border-b-2 border-neutral-900 bg-neutral-800 px-3 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40'

export default function CustomSessionDialog({
  open,
  onClose,
  onStart,
  deckId,
}: {
  open: boolean
  onClose: () => void
  onStart: (config: SessionConfig) => void
  deckId: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const startDeck = deckTree.find((n) => n.id === deckId)
  const [selected, setSelected] = useState(() => new Set(startDeck ? leafIds(startDeck) : []))
  const [include, setInclude] = useState<Include>('all')
  const [sorting, setSorting] = useState<Sorting>('shuffled')
  const [repetition, setRepetition] = useState<Repetition>('once')
  const [front, setFront] = useState<Front>('term')

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const test = includeOptions.find((o) => o.value === include)!.test
  const countCards = (ids: string[]) => ids.filter(test).length
  // Distinct selected cards that pass the include filter, in deck/section order.
  const ids = [...new Set(selectedCardIds(deckTree, selected))].filter(test)
  const total = ids.length

  function start() {
    onStart({ ids: sortIds(ids, sorting), front, repeatMissed: repetition === 'repeat-missed' })
    onClose()
  }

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

      {/* Menus open upward: they sit near the bottom of the dialog. */}
      <div className="grid gap-4 px-5 py-4 sm:grid-cols-3">
        <Select label="Sorting" value={sorting} options={sortingOptions} onChange={setSorting} placement="up" />
        <Select label="Repetition" value={repetition} options={repetitionOptions} onChange={setRepetition} placement="up" />
        <Select label="Front" value={front} options={frontOptions} onChange={setFront} placement="up" />
      </div>

      <footer className="flex items-center gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
        <span className="flex-1 text-sm text-neutral-600" aria-live="polite">
          {total} {total === 1 ? 'card' : 'cards'} selected
        </span>
        <button type="button" onClick={onClose} className={`inline-flex items-center ${keycapClass}`}>Cancel</button>
        <button type="button" onClick={start} disabled={total === 0} className={keycapPrimary}>Start session</button>
      </footer>
    </dialog>
  )
}
