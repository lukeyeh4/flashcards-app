import { useState } from 'react'
import { keycapPrimaryClass } from './Dropdown'
import Segmented from './Segmented'
import Switch from './Switch'
import { CloseButton } from './XIcon'
import type { Card } from '../data/sample'
import { useFlashcardSettings } from '../settings/flashcardSettings'
import { useStarred } from '../study/starred'

// First thing on the study page: basic choices, then Start. Panel styled like the session summary.

type Which = 'all' | 'unknown' | 'starred'

const row = 'flex min-h-12 items-center justify-between gap-4 border-b border-neutral-200 px-5 py-2 text-sm'

export default function StartPanel({
  title,
  cards,
  onStart,
  onMoreOptions,
  onExit,
}: {
  title: string
  cards: Card[]
  /** Ids to study, in deck order (the caller applies Shuffle). */
  onStart: (ids: string[]) => void
  onMoreOptions: () => void
  /** Leave the study page (back to the deck). */
  onExit: () => void
}) {
  const { settings, update } = useFlashcardSettings()
  const { starred } = useStarred()
  const [which, setWhich] = useState<Which>('all')
  const ids = cards
    .filter((c) => (which === 'unknown' ? c.status !== 'Known' : which === 'starred' ? starred.has(c.id) : true))
    .map((c) => c.id)

  return (
    <section
      aria-labelledby="start-title"
      className="w-full max-w-lg animate-[card-in_250ms_ease-out] border border-neutral-300 bg-white motion-reduce:animate-none"
    >
      <header className="flex items-center justify-between border-b border-neutral-300 px-5 py-3">
        <h2 id="start-title" className="font-semibold">{title}</h2>
        <CloseButton onClick={onExit} label="Exit" />
      </header>
      <div className={row}>
        <span>Cards</span>
        <Segmented
          label="Cards"
          value={which}
          onChange={setWhich}
          options={[
            { value: 'all', label: 'All' },
            { value: 'unknown', label: 'Not known' },
            { value: 'starred', label: 'Starred' },
          ]}
        />
      </div>
      <div className={row}>
        <span>Front</span>
        <Segmented
          label="Front"
          value={settings.front}
          onChange={(front) => update({ front })}
          options={[
            { value: 'term', label: 'Term' },
            { value: 'definition', label: 'Definition' },
          ]}
        />
      </div>
      <div className={`${row} border-b-0`}>
        <span>Shuffle</span>
        <Switch label="Shuffle" checked={settings.shuffle} onChange={(shuffle) => update({ shuffle })} />
      </div>
      <footer className="flex items-center gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
        <button type="button" onClick={onMoreOptions} className="h-8 px-2 text-sm text-neutral-700 hover:bg-neutral-100">
          More options
        </button>
        <span className="flex-1 text-right text-sm text-neutral-600 tabular-nums" aria-live="polite">
          {ids.length} {ids.length === 1 ? 'card' : 'cards'}
        </span>
        <button type="button" autoFocus onClick={() => onStart(ids)} disabled={ids.length === 0} className={`h-8 ${keycapPrimaryClass}`}>
          Start
        </button>
      </footer>
    </section>
  )
}
