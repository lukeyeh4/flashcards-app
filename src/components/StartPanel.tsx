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
  const ids = filterCards(cards, which, starred).map((c) => c.id)

  return (
    <SetupPanel
      title={title}
      onExit={onExit}
      count={{ n: ids.length, noun: 'card' }}
      onStart={() => onStart(ids)}
      footerLeft={
        <button type="button" onClick={onMoreOptions} className="h-8 px-2 text-sm text-neutral-700 hover:bg-neutral-100">
          More options
        </button>
      }
    >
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
