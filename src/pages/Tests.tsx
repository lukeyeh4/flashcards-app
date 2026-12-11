import DeckList from '../components/DeckList'
import { deckById, folderById } from '../data/sample'
import { timeAgo, useTestResults } from '../study/testResults'

// Tests overview: take a test per deck, then recent results. See DESIGN.md › Tests.

const sectionTitle = 'text-[22px] font-extrabold tracking-tight'

export default function Tests() {
  const { results } = useTestResults()

  function deckSummary(deckId: string): string {
    const mine = results.filter((r) => r.deckId === deckId)
    if (mine.length === 0) return 'Not taken yet'
    const best = mine.reduce((a, b) => (b.score / b.total > a.score / a.total ? b : a))
    return `Best ${best.score} / ${best.total} · last ${timeAgo(mine[0].at)}`
  }

  return (
    <div className="flex flex-col gap-10">
      <h1 className="text-[40px] leading-tight font-extrabold tracking-[-0.025em]">Tests</h1>

      <section aria-labelledby="tests-decks" className="flex flex-col gap-4">
        <h2 id="tests-decks" className={sectionTitle}>Decks</h2>
        <DeckList meta={(d) => deckSummary(d.id)} action={{ label: 'Take test', to: (d) => `/decks/${d.id}/test` }} />
      </section>

      <section aria-labelledby="tests-recent" className="flex flex-col gap-4">
        <h2 id="tests-recent" className={sectionTitle}>Recent results</h2>
        {results.length === 0 ? (
          <p className="text-lg text-neutral-700">No tests yet.</p>
        ) : (
          <ul aria-label="Recent results" className="flex flex-col gap-3">
            {results.slice(0, 10).map((r) => (
              <li key={r.at} className="paper flex items-center gap-4 rounded-[14px]! px-5 py-3.5">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-extrabold">{folderById(r.deckId)?.name ?? deckById(r.deckId)?.name ?? 'Deleted deck'}</span>
                  <span className="text-sm font-semibold text-neutral-600">{timeAgo(r.at)}</span>
                </span>
                <span className="text-xl font-extrabold tabular-nums">
                  {r.score} / {r.total}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
