import DeckList from '../components/DeckList'
import { deckById, folderById } from '../data/sample'
import { timeAgo, useTestResults } from '../study/testResults'

// Tests overview: take a test per deck, then recent results. Same ruled lists as Decks.

const sectionTitle = 'text-xl font-semibold'

export default function Tests() {
  const { results } = useTestResults()

  function deckSummary(deckId: string): string {
    const mine = results.filter((r) => r.deckId === deckId)
    if (mine.length === 0) return 'Not taken yet'
    const best = mine.reduce((a, b) => (b.score / b.total > a.score / a.total ? b : a))
    return `Best ${best.score} / ${best.total} · last ${timeAgo(mine[0].at)}`
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Tests</h1>

      <section aria-labelledby="tests-decks" className="flex flex-col gap-3">
        <h2 id="tests-decks" className={sectionTitle}>Decks</h2>
        <DeckList meta={(d) => deckSummary(d.id)} action={{ label: 'Take test', to: (d) => `/decks/${d.id}/test` }} />
      </section>

      <section aria-labelledby="tests-recent" className="flex flex-col gap-3">
        <h2 id="tests-recent" className={sectionTitle}>Recent results</h2>
        {results.length === 0 ? (
          <p className="text-sm text-neutral-600">No tests yet.</p>
        ) : (
          <ul aria-label="Recent results" className="border border-neutral-300 bg-white">
            {results.slice(0, 10).map((r) => (
              <li key={r.at} className="flex items-center gap-4 border-b border-neutral-200 px-4 py-3 last:border-b-0">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-medium">{folderById(r.deckId)?.name ?? deckById(r.deckId).name}</span>
                  <span className="text-sm text-neutral-600">{timeAgo(r.at)}</span>
                </span>
                <span className="font-semibold tabular-nums">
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
