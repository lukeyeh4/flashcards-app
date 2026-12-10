import { Link } from 'react-router-dom'
import { cardsForDeck, decks, useDataVersion, type Card } from '../data/sample'
import { timeStudiedOptions } from '../components/TimeStudiedOptions'
import { Variant } from '../dev/variants'
import { useStudyLog } from '../study/studyTime'

// Stats: time studied, progress ring across all cards, progress per deck. Graphics first, no subtext.
// See DESIGN.md › Stats page.

const sectionTitle = 'text-xl font-semibold'
const eyebrow = 'text-xs font-semibold uppercase tracking-wide text-neutral-600'

/** Known / learning / new, darkest first (same shades as the deck boxes). */
const levels = [
  { status: 'Known', swatch: 'bg-neutral-800', stroke: 'stroke-neutral-800' },
  { status: 'Learning', swatch: 'bg-neutral-400', stroke: 'stroke-neutral-400' },
  { status: 'New', swatch: 'bg-neutral-200', stroke: 'stroke-neutral-200' },
] as const

function counts(cards: Card[]) {
  return levels.map((l) => ({ ...l, n: cards.filter((c) => c.status === l.status).length }))
}

const describe = (cards: Card[]) => counts(cards).map((p) => `${p.n} ${p.status.toLowerCase()}`).join(', ')

/** Stacked known/learning/new bar; the empty track reads as New. */
function ProgressBar({ cards, height = 'h-2' }: { cards: Card[]; height?: string }) {
  const pct = (n: number) => `${(n / Math.max(1, cards.length)) * 100}%`
  return (
    <span role="img" aria-label={describe(cards)} className={`flex w-full bg-neutral-200 ${height}`}>
      {counts(cards).slice(0, 2).map((p) => (
        <span key={p.status} className={p.swatch} style={{ width: pct(p.n) }} />
      ))}
    </span>
  )
}

/** Known/learning/new ring, known / total in the middle. Butt caps keep segment ends square. */
function ProgressRing({ cards }: { cards: Card[] }) {
  const parts = counts(cards)
  const r = 15.9155 // circumference 100, so dash lengths are percentages
  let offset = 0
  return (
    <div role="img" aria-label={describe(cards)} className="relative size-40 flex-none">
      <svg viewBox="0 0 36 36" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="4" className="stroke-neutral-200" />
        {parts.slice(0, 2).map((p) => {
          const len = (p.n / Math.max(1, cards.length)) * 100
          const seg = (
            <circle key={p.status} cx="18" cy="18" r={r} fill="none" strokeWidth="4" className={p.stroke} strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={-offset} />
          )
          offset += len
          return seg
        })}
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tabular-nums">
        {parts[0].n} / {cards.length}
      </span>
    </div>
  )
}

/** Progress as a ring with a ruled Known / Learning / New legend (in use). */
function ProgressRingBox({ cards }: { cards: Card[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-5 border border-neutral-300 bg-white p-5">
      <ProgressRing cards={cards} />
      <dl className="flex min-w-48 flex-1 flex-col">
        {counts(cards).map((p) => (
          <div key={p.status} className="flex items-center gap-3 border-b border-neutral-200 py-2.5 last:border-b-0">
            <dt className={`flex flex-1 items-center gap-2 ${eyebrow}`}>
              <span aria-hidden="true" className={`size-2.5 border border-neutral-300 ${p.swatch}`} />
              {p.status}
            </dt>
            <dd className="text-2xl font-semibold tabular-nums">{p.n}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Progress as one wide bar over a Known / Learning / New strip (the earlier design). */
function ProgressStrip({ cards }: { cards: Card[] }) {
  return (
    <div className="border border-neutral-300 bg-white">
      <div className="px-4 pt-4 pb-3">
        <ProgressBar cards={cards} height="h-4" />
      </div>
      <dl className="grid grid-cols-3 border-t border-neutral-300">
        {counts(cards).map((p, i) => (
          <div key={p.status} className={`border-neutral-300 px-4 py-3 ${i ? 'border-l' : ''}`}>
            <dt className={`flex items-center gap-2 ${eyebrow}`}>
              <span aria-hidden="true" className={`size-2.5 border border-neutral-300 ${p.swatch}`} />
              {p.status}
            </dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{p.n}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function Stats() {
  useDataVersion() // re-render after deck edits
  const log = useStudyLog()
  const allCards = decks.flatMap((d) => cardsForDeck(d.id))

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Stats</h1>

      <section aria-labelledby="stats-time" className="flex flex-col gap-3">
        <h2 id="stats-time" className={sectionTitle}>Time studied</h2>
        <Variant
          id="stats.time"
          label="Time studied"
          options={Object.fromEntries(Object.entries(timeStudiedOptions).map(([name, Body]) => [name, <Body log={log} />]))}
        />
      </section>

      <section aria-labelledby="stats-progress" className="flex flex-col gap-3">
        <h2 id="stats-progress" className={sectionTitle}>Progress</h2>
        {allCards.length === 0 ? (
          <p className="text-sm text-neutral-600">No cards yet.</p>
        ) : (
          <Variant
            id="stats.progress"
            label="Progress"
            options={{
              Ring: <ProgressRingBox cards={allCards} />,
              Bar: <ProgressStrip cards={allCards} />,
            }}
          />
        )}
      </section>

      {decks.length > 0 && (
        <section aria-labelledby="stats-decks" className="flex flex-col gap-3">
          <h2 id="stats-decks" className={sectionTitle}>Decks</h2>
          <ul aria-label="Deck progress" className="border border-neutral-300 bg-white">
            {decks.map((d) => {
              const cards = cardsForDeck(d.id)
              const known = cards.filter((c) => c.status === 'Known').length
              return (
                <li key={d.id} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b border-neutral-200 px-4 py-3 last:border-b-0 sm:grid-cols-[minmax(0,14rem)_1fr_4rem]">
                  <Link to={`/decks/${d.id}`} className="truncate font-medium underline-offset-2 hover:underline">
                    {d.name}
                  </Link>
                  <span className="order-last col-span-2 sm:order-none sm:col-span-1">
                    <ProgressBar cards={cards} />
                  </span>
                  <span className="text-right font-semibold tabular-nums" aria-label={`${known} of ${cards.length} known`}>
                    {known} / {cards.length}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
