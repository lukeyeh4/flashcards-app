import { useEffect, useState } from 'react'
import type { Card } from '../data/sample'
import { useStarred } from '../study/starred'
import CardText from './CardText'
import StarButton from './StarButton'

// The one way to show cards as a list (dialogs, deck pages, …). See DESIGN.md › Card list.
// Each card is its own square box: term | divider | definition, star at the top right.
// No group headings. With `hideBacks`, definitions are blurred: hover or focus peeks, click keeps one shown.

export default function CardList({
  cards,
  hideBacks = false,
  inset = 'px-5',
  empty = 'No cards.',
  onEdit,
}: {
  cards: Card[]
  /** Blur every definition; hover/focus to peek, click to keep one shown. */
  hideBacks?: boolean
  /** Padding around the list: match the container (`px-5` in dialogs). */
  inset?: string
  empty?: string
  /** Shows an edit (pencil) key on each card. */
  onEdit?: (card: Card) => void
}) {
  const { starred, toggleStar } = useStarred()
  const [peeked, setPeeked] = useState<Set<string>>(new Set())
  // Turning hiding on or off starts everyone covered again.
  useEffect(() => setPeeked(new Set()), [hideBacks])

  if (cards.length === 0) return <p className={`${inset} py-3 text-sm text-neutral-600`}>{empty}</p>

  function togglePeek(id: string) {
    const next = new Set(peeked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setPeeked(next)
  }

  return (
    <ul className={`flex flex-col gap-2 py-3 ${inset}`}>
      {cards.map((c) => {
        const covered = hideBacks && !peeked.has(c.id)
        return (
          <li key={c.id} className="flex items-start gap-3 border border-neutral-300 bg-white py-3 pr-2 pl-4">
            <div className="grid min-w-0 flex-1 gap-3 py-0.5 sm:grid-cols-[2fr_1px_3fr]">
              <div className="min-w-0 font-medium">
                <CardText text={c.front} html={c.frontHtml} />
              </div>
              <span aria-hidden="true" className="h-px bg-neutral-200 sm:h-auto" />
              {hideBacks ? (
                <button
                  type="button"
                  onClick={() => togglePeek(c.id)}
                  aria-label={covered ? `Show definition of ${c.front}` : `Hide definition of ${c.front}`}
                  className={`text-left text-neutral-700 outline-offset-2 transition-[filter] duration-150 motion-reduce:transition-none ${
                    covered ? 'cursor-pointer blur-[6px] select-none hover:blur-none focus-visible:blur-none' : ''
                  }`}
                >
                  <CardText text={c.back} html={c.backHtml} />
                </button>
              ) : (
                <div className="min-w-0 text-neutral-700">
                  <CardText text={c.back} html={c.backHtml} />
                </div>
              )}
            </div>
            <div className="-my-1.5 flex flex-none">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(c)}
                  aria-label={`Edit ${c.front}`}
                  title="Edit"
                  className="group flex size-9 items-center justify-center text-neutral-300 hover:text-neutral-600 focus-visible:text-neutral-600"
                >
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className="group-active:scale-90">
                    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
                    <path d="M13.5 6.5l4 4" />
                  </svg>
                </button>
              )}
              <StarButton starred={starred.has(c.id)} onToggle={() => toggleStar(c.id)} className="flex-none" />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
