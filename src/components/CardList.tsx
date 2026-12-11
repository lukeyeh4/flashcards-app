import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Card } from '../data/sample'
import { parseDate } from '../data/dates'
import { useStarred } from '../study/starred'
import CardText from './CardText'
import StarButton from './StarButton'
import { useOverflows } from './useOverflows'

// The one way to show cards as a set (deck page, search, missed cards). See DESIGN.md › Card.
// Each card is white card stock: term, then definition. The gold star shows only when starred
// (or on hover, to star). With `onEdit` the whole card is a button that edits it.
// With `hideBacks`, definitions are blurred: hover or focus peeks, click keeps one shown.

export default function CardList({
  cards,
  hideBacks = false,
  columns = 'sm:grid-cols-2 lg:grid-cols-3',
  empty = 'No cards.',
  onEdit,
  action,
}: {
  cards: Card[]
  /** Blur every definition; hover/focus to peek, click to keep one shown. */
  hideBacks?: boolean
  /** Grid columns above the phone breakpoint (one column in narrow dialogs). */
  columns?: string
  empty?: string
  /** Clicking a card edits it. */
  onEdit?: (card: Card) => void
  /** A control under a card's text (e.g. I was right in a missed list). */
  action?: (card: Card) => ReactNode
}) {
  const { starred, toggleStar } = useStarred()
  const [peeked, setPeeked] = useState<Set<string>>(new Set())
  // Turning hiding on or off starts everyone covered again.
  useEffect(() => setPeeked(new Set()), [hideBacks])

  // Definition text: identical shown or blurred, so hiding never changes a card's size.
  const backText = 'text-left text-[15px] leading-relaxed text-neutral-700 [overflow-wrap:anywhere]'

  if (cards.length === 0) return <p className="py-2 text-[15px] text-neutral-600">{empty}</p>

  function togglePeek(id: string) {
    const next = new Set(peeked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setPeeked(next)
  }

  return (
    <ul className={`grid grid-cols-1 gap-x-5 gap-y-6 pb-1 ${columns}`}>
      {cards.map((c) => {
        const covered = hideBacks && !peeked.has(c.id)
        const isStarred = starred.has(c.id)
        return (
          <li key={c.id} className="stock group/card relative flex min-h-[120px] flex-col">
            {onEdit && (
              // Full-size layer under the text: buttons can't nest, so the peek and star sit above it.
              <button type="button" onClick={() => onEdit(c)} aria-label={`Edit ${c.front}`} className="absolute inset-0 rounded-[14px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink" />
            )}
            <div className="pointer-events-none relative flex flex-1 flex-col gap-2 px-5 pt-[18px] pb-5 pr-11">
              {c.date && <div className="-mb-1.5 text-[13px] font-bold text-neutral-600 tabular-nums">{parseDate(c.date)?.label ?? c.date}</div>}
              <div className="text-[21px] leading-snug font-extrabold tracking-tight [overflow-wrap:anywhere]">
                <CardText text={c.front} html={c.frontHtml} />
              </div>
              {hideBacks ? (
                <button
                  type="button"
                  onClick={() => togglePeek(c.id)}
                  aria-label={covered ? `Show definition of ${c.front}` : `Hide definition of ${c.front}`}
                  className={`pointer-events-auto ${backText} outline-offset-2 transition-[filter] duration-150 motion-reduce:transition-none ${
                    covered ? 'cursor-pointer blur-[6px] select-none hover:blur-none focus-visible:blur-none' : ''
                  }`}
                >
                  <Definition card={c} />
                </button>
              ) : (
                <div className={backText}>
                  <Definition card={c} />
                </div>
              )}
            </div>
            {action && <div className="-mt-3 flex justify-end px-2 pb-2">{action(c)}</div>}
            <StarButton
              starred={isStarred}
              onToggle={() => toggleStar(c.id)}
              className={`absolute top-1.5 right-1.5 ${isStarred ? '' : 'opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-40'}`}
            />
          </li>
        )
      })}
    </ul>
  )
}

/**
 * A card's definition, at most 6 lines (6 × 1.625em line height); longer ones fade out at the bottom.
 * The full text is in the card editor (click the card) and screen readers still read all of it (it is only hidden visually).
 */
function Definition({ card }: { card: Card }) {
  const ref = useRef<HTMLDivElement>(null)
  const over = useOverflows(ref)
  return (
    <div ref={ref} className={`max-h-[9.75em] overflow-hidden ${over ? 'fade-bottom' : ''}`}>
      <div>
        <CardText text={card.back} html={card.backHtml} />
      </div>
    </div>
  )
}
