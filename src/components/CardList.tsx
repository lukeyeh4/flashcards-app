import type { ReactNode } from 'react'
import { deckById, sectionOf, type Card } from '../data/sample'
import { useStarred } from '../study/starred'

// The one way to show cards as a list (dialogs, deck pages, …). See DESIGN.md › Card list.
// Row: front (medium) over back (secondary), optional meta on the right, ★ if starred.
// Optional groups get a ruled label band with a count; a lone group shows no band.

export type CardMeta = 'type' | 'tags' | 'status' | 'deck'
export type CardGroupBy = 'none' | 'deck' | 'section'

function groupLabel(c: Card, by: CardGroupBy): string {
  if (by === 'deck') return deckById(c.deckId).name
  if (by === 'section') return sectionOf(c.id) ?? 'Other'
  return ''
}

function metaText(c: Card, meta: CardMeta[]): string {
  return meta
    .map((m) => (m === 'deck' ? deckById(c.deckId).name : c[m]))
    .filter(Boolean)
    .join(' · ')
}

export default function CardList({
  cards,
  groupBy = 'none',
  meta = [],
  leading,
  inset = 'px-5',
  empty = 'No cards.',
}: {
  cards: Card[]
  groupBy?: CardGroupBy
  /** Extra details shown small on the right of each row. */
  meta?: CardMeta[]
  /** Control before the text, e.g. a select checkbox. */
  leading?: (card: Card) => ReactNode
  /** Horizontal padding: match the container (`px-5` in dialogs). */
  inset?: string
  empty?: string
}) {
  const { starred } = useStarred()
  if (cards.length === 0) return <p className={`${inset} py-3 text-sm text-neutral-600`}>{empty}</p>

  // Groups keep the order cards first appear in.
  const groups = new Map<string, Card[]>()
  for (const c of cards) {
    const key = groupLabel(c, groupBy)
    groups.set(key, [...(groups.get(key) ?? []), c])
  }
  const showBands = groups.size > 1

  const rows = (list: Card[]) => (
    <ul>
      {list.map((c) => (
        <li key={c.id} className={`flex items-start gap-3 border-b border-neutral-200 py-2.5 text-sm last:border-b-0 ${inset}`}>
          {leading && <span className="flex h-5 flex-none items-center">{leading(c)}</span>}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-medium">{c.front}</span>
            <span className="text-neutral-600">{c.back}</span>
          </span>
          {meta.length > 0 && <span className="flex-none pt-0.5 text-xs text-neutral-600">{metaText(c, meta)}</span>}
          {starred.has(c.id) && (
            <span role="img" aria-label="Starred" className="flex-none text-neutral-700">
              ★
            </span>
          )}
        </li>
      ))}
    </ul>
  )

  if (!showBands) return rows(cards)
  return (
    <div>
      {[...groups].map(([label, list]) => (
        <section key={label} aria-label={label} className="border-b border-neutral-200 last:border-b-0">
          <h3
            className={`sticky top-0 z-[1] flex justify-between border-b border-neutral-200 bg-neutral-50 py-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600 ${inset}`}
          >
            {label}
            <span className="tabular-nums">{list.length}</span>
          </h3>
          {rows(list)}
        </section>
      ))}
    </div>
  )
}
