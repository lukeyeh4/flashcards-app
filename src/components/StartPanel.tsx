import { useState } from 'react'
import Segmented from './Segmented'
import SetupPanel, { setupRow } from './SetupPanel'
import Switch from './Switch'
import type { Card } from '../data/sample'
import { useFlashcardSettings } from '../settings/flashcardSettings'
import { useStarred } from '../study/starred'

// Before a flashcard session: basic choices, then Start.

export type Which = 'all' | 'unknown' | 'starred'

export const whichOptions: { value: Which; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unknown', label: 'Not known' },
  { value: 'starred', label: 'Starred' },
]

/** Cards matching the Cards choice. */
export function filterCards(cards: Card[], which: Which, starred: Set<string>): Card[] {
  return cards.filter((c) => (which === 'unknown' ? c.status !== 'Known' : which === 'starred' ? starred.has(c.id) : true))
}

export default function StartPanel({
  title,
  cards,
  onStart,
  onMoreOptions,
}: {
  title: string
  cards: Card[]
  /** Ids to study, in deck order (the caller applies Shuffle). */
  onStart: (ids: string[]) => void
  onMoreOptions: () => void
}) {
  const { settings, update } = useFlashcardSettings()
  const { starred } = useStarred()
  const [which, setWhich] = useState<Which>('all')
  const ids = filterCards(cards, which, starred).map((c) => c.id)
  // Status from each card's latest answer: Got it = Known, Missed = Learning, never answered = New.
  const count = (s: Card['status']) => cards.filter((c) => c.status === s).length
  const progress = (['Known', 'Learning', 'New'] as const).flatMap((s) => (count(s) ? [`${count(s)} ${s.toLowerCase()}`] : []))

  return (
    <SetupPanel
      title={title}
      count={{ n: ids.length, noun: 'card' }}
      onStart={() => onStart(ids)}
      footerLeft={
        <button type="button" onClick={onMoreOptions} className="quiet h-11 px-3 text-[15px] font-bold">
          More options
        </button>
      }
    >
      <p className="-mt-1 px-6 pb-2 text-[15px] font-semibold text-neutral-600 tabular-nums">{progress.join(' · ')}</p>
      <div className={setupRow}>
        <span>Cards</span>
        <Segmented label="Cards" value={which} onChange={setWhich} options={whichOptions} />
      </div>
      <div className={setupRow}>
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
      <div className={setupRow}>
        <span>Shuffle</span>
        <Switch label="Shuffle" checked={settings.shuffle} onChange={(shuffle) => update({ shuffle })} />
      </div>
    </SetupPanel>
  )
}
