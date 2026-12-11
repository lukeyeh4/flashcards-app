import { Link } from 'react-router-dom'
import { cardsForDeck, decks, useDataVersion, type Card } from '../data/sample'
import { timeStudiedOptions } from '../components/TimeStudiedOptions'
import { colorOf, deckPaint } from '../data/deckColors'
import { Variant } from '../dev/variants'
import { useStudyLog } from '../study/studyTime'

// Stats: time studied, then how many cards you know, overall and per deck. Known is the only
// status shown (green, like the band in the deck stacks). See DESIGN.md › Stats page.

const h2 = 'text-[22px] font-extrabold tracking-tight'
const knownOf = (cards: Card[]) => cards.filter((c) => c.status === 'Known').length

/** Green "known" bar in a recessed track. */
function KnownBar({ known, total, className = 'h-3' }: { known: number; total: number; className?: string }) {
  return (
    <span role="img" aria-label={`${known} of ${total} known`} className={`inset block overflow-hidden rounded-full! ${className}`}>
      <span className="block h-full rounded-full bg-linear-to-b from-[#5e9474] to-[#3a7458]" style={{ width: `${(known / Math.max(1, total)) * 100}%` }} />
    </span>
  )
}

export default function Stats() {
  useDataVersion() // re-render after deck edits
  const log = useStudyLog()
  const allCards = decks.flatMap((d) => cardsForDeck(d.id))
  const known = knownOf(allCards)

  return (
    <div className="flex flex-col gap-10">
      <h1 className="text-[40px] leading-tight font-extrabold tracking-[-0.025em]">Stats</h1>

      <section aria-labelledby="stats-time" className="flex flex-col gap-4">
        <h2 id="stats-time" className={h2}>Time studied</h2>
        <Variant
          id="stats.time"
          label="Time studied"
          options={Object.fromEntries(Object.entries(timeStudiedOptions).map(([name, Body]) => [name, <Body log={log} />]))}
        />
      </section>

      <section aria-labelledby="stats-known" className="flex flex-col gap-4">
        <h2 id="stats-known" className={h2}>Known</h2>
        {allCards.length === 0 ? (
          <p className="text-lg text-neutral-700">No cards yet.</p>
        ) : (
          <div className="paper flex flex-col gap-4 p-6">
            <p className="text-[40px] leading-none font-extrabold tabular-nums">
              {known} <span className="text-2xl font-bold text-neutral-600">/ {allCards.length} cards</span>
            </p>
            <KnownBar known={known} total={allCards.length} className="h-4" />
          </div>
        )}
      </section>

      {decks.length > 0 && (
        <section aria-labelledby="stats-decks" className="flex flex-col gap-4">
          <h2 id="stats-decks" className={h2}>Decks</h2>
          <ul aria-label="Known per deck" className="flex flex-col gap-3">
            {decks.map((d) => {
              const cards = cardsForDeck(d.id)
              const k = knownOf(cards)
              return (
                <li
                  key={d.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2.5 rounded-[14px] px-5 py-4 sm:grid-cols-[minmax(0,14rem)_1fr_4.5rem]"
                  style={{ background: `linear-gradient(170deg, ${deckPaint[colorOf(d)].face}, ${deckPaint[colorOf(d)].low})`, boxShadow: '0 3px 0 rgb(60 40 15 / 0.12), 0 8px 16px rgb(60 40 15 / 0.1)', color: '#2a241d' }}
                >
                  <Link to={`/decks/${d.id}`} className="truncate text-[17px] font-extrabold hover:underline">
                    {d.name}
                  </Link>
                  <span className="order-last col-span-2 sm:order-none sm:col-span-1">
                    <KnownBar known={k} total={cards.length} />
                  </span>
                  <span className="text-right font-bold tabular-nums">
                    {k} / {cards.length}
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
