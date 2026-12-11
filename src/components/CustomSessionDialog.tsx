import { useEffect, useState } from 'react'
import { keycapPrimaryClass } from './Dropdown'
import Modal from './Modal'
import DeckTreePicker, { leafIds, selectedCardIds } from './DeckTreePicker'
import Select, { type SelectOption } from './Select'
import { cardById, getDeckTree, missedLastSession, reviewsByCard } from '../data/sample'
import { useStarred } from '../study/starred'
import { shuffled } from '../study/session'
import { useFlashcardSettings, type Front } from '../settings/flashcardSettings'

// Builds a study session from decks/sections + include filter, ordered by Sorting.

export type { Front }
export type SessionConfig = { ids: string[]; front: Front; repeatMissed: boolean; shuffled: boolean }

type Sorting = 'shuffled' | 'deck' | 'weakest' | 'recent'
type Repetition = 'once' | 'repeat-missed'

const sortingOptions: SelectOption<Sorting>[] = [
  { value: 'shuffled', label: 'Shuffled' },
  { value: 'deck', label: 'Deck order' },
  { value: 'weakest', label: 'Weakest first' },
  { value: 'recent', label: 'Least recently studied' },
]
const repetitionOptions: SelectOption<Repetition>[] = [
  { value: 'once', label: 'Once through' },
  { value: 'repeat-missed', label: 'Repeat missed until correct' },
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

/** When the card was last answered; never-studied cards sort first. */
function lastAnswered(id: string): number {
  return reviewsByCard.get(id)?.at(-1)?.at ?? 0
}

function sortIds(ids: string[], sorting: Sorting): string[] {
  if (sorting === 'shuffled') return shuffled(ids)
  if (sorting === 'weakest') return [...ids].sort((a, b) => weakness(a) - weakness(b))
  if (sorting === 'recent') return [...ids].sort((a, b) => lastAnswered(a) - lastAnswered(b))
  return ids
}

type Include = 'all' | 'unknown' | 'missed' | 'starred'

const includeOptions: { value: Include; label: string; test: (id: string, starred: Set<string>) => boolean }[] = [
  { value: 'all', label: 'All', test: () => true },
  { value: 'unknown', label: 'Not known', test: (id) => cardById.get(id)?.status !== 'Known' },
  { value: 'missed', label: 'Missed last time', test: (id) => missedLastSession.has(id) },
  { value: 'starred', label: 'Starred', test: (id, starred) => starred.has(id) },
]

const sectionLabel = 'text-sm font-bold text-neutral-700'

const keycapPrimary = `h-10 ${keycapPrimaryClass}`

export default function CustomSessionDialog({
  open,
  onClose,
  onStart,
  deckIds,
}: {
  open: boolean
  onClose: () => void
  onStart: (config: SessionConfig) => void
  /** Decks selected to start with (the deck or folder being studied). */
  deckIds: string[]
}) {
  const [deckTree] = useState(getDeckTree)
  const startDecks = deckTree.filter((n) => deckIds.includes(n.id))
  const [selected, setSelected] = useState(() => new Set(startDecks.flatMap(leafIds)))
  const [include, setInclude] = useState<Include>('all')
  const { settings } = useFlashcardSettings()
  const [sorting, setSorting] = useState<Sorting>(settings.shuffle ? 'shuffled' : 'deck')
  const [repetition, setRepetition] = useState<Repetition>(settings.repeatMissed ? 'repeat-missed' : 'once')
  const [front, setFront] = useState<Front>(settings.front)

  // Each time it opens, start from the current flashcard settings
  // (keeping choices the settings don't cover, like Weakest first).
  useEffect(() => {
    if (!open) return
    setFront(settings.front)
    setSorting((s) => (settings.shuffle ? 'shuffled' : s === 'shuffled' ? 'deck' : s))
    setRepetition((r) => (settings.repeatMissed ? 'repeat-missed' : r === 'repeat-missed' ? 'once' : r))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const { starred } = useStarred()
  const includeTest = includeOptions.find((o) => o.value === include)!.test
  const test = (id: string) => includeTest(id, starred)
  const countCards = (ids: string[]) => ids.filter(test).length
  // Distinct selected cards that pass the include filter, in deck/section order.
  const ids = [...new Set(selectedCardIds(deckTree, selected))].filter(test)
  const total = ids.length

  function start() {
    onStart({ ids: sortIds(ids, sorting), front, repeatMissed: repetition === 'repeat-missed', shuffled: sorting === 'shuffled' })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Custom study session">

      <section aria-labelledby="cs-decks" className="flex flex-col gap-3 px-5 py-4">
        <h3 id="cs-decks" className={sectionLabel}>Decks</h3>
        {/* Include filter: joined square segments; it changes the counts in the tree below. */}
        <div role="group" aria-label="Include" className="inset flex gap-1 p-1">
          {includeOptions.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={include === o.value}
              onClick={() => setInclude(o.value)}
              className={`h-8 flex-1 whitespace-nowrap rounded-[9px] px-2 text-sm font-bold ${
                include === o.value ? 'bg-linear-to-b from-white to-neutral-100 text-neutral-900 shadow-[0_2px_0_var(--n-key-edge),0_3px_6px_rgb(60_40_15/0.15)]' : 'text-neutral-600 hover:text-neutral-900'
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
          initiallyExpanded={startDecks.length === 1 ? [startDecks[0].id] : []}
        />
      </section>

      {/* Menus open upward: they sit near the bottom of the dialog. */}
      <div className="grid gap-4 px-5 py-4 sm:grid-cols-3">
        <Select label="Sorting" value={sorting} options={sortingOptions} onChange={setSorting} placement="up" />
        <Select label="Repetition" value={repetition} options={repetitionOptions} onChange={setRepetition} placement="up" />
        <Select label="Front" value={front} options={frontOptions} onChange={setFront} placement="up" />
      </div>

      <footer className="flex items-center gap-2 px-5 pt-3 pb-5">
        <span className="flex-1 text-sm text-neutral-600" aria-live="polite">
          {total} {total === 1 ? 'card' : 'cards'} selected
        </span>
        <button type="button" onClick={onClose} className="quiet h-10 px-4 text-[15px] font-bold">Cancel</button>
        <button type="button" onClick={start} disabled={total === 0} className={keycapPrimary}>Start session</button>
      </footer>
    </Modal>
  )
}
