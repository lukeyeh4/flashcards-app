import { Link, useParams } from 'react-router-dom'
import { btnPrimary, btnSecondary, eyebrow } from '../components/ui'
import { cards, deckById } from '../data/sample'

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="rounded border border-b-2 border-neutral-400 bg-white px-1.5 text-[11px] font-normal text-neutral-700">
      {children}
    </kbd>
  )
}

export default function Study() {
  const deck = deckById(useParams().deckId)
  const current = cards[0]
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <header className="flex flex-wrap items-center gap-4 border-b border-neutral-300 bg-white px-8 py-4">
        <Link to={`/decks/${deck.id}`} className={`${btnSecondary} h-10`}>✕ Exit</Link>
        <div className="min-w-60 flex-1">
          <h1 className="font-semibold">{deck.name} · Flashcards</h1>
          <div className="mt-1.5 flex items-center gap-2.5">
            <div className="h-1.5 flex-1 rounded bg-neutral-200">
              <div className="h-1.5 w-[38%] rounded bg-neutral-500" />
            </div>
            <span className="text-sm text-neutral-600">18 / {deck.cardCount}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`${btnSecondary} h-10 px-3`}>↶ Undo</button>
          <Link to={`/decks/${deck.id}/cards/new`} className={`${btnSecondary} h-10 px-3`}>✎ Edit card</Link>
          <button type="button" className={`${btnSecondary} h-10 px-3`}>Shuffle</button>
          <button type="button" aria-label="Session settings" className={`${btnSecondary} h-10 w-10 px-0`}>⚙</button>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-7 px-6 py-10">
        <div className="flex gap-4 text-sm text-neutral-600">
          <span>Missed: 3</span><span>·</span><span>Got it: 15</span><span>·</span><span>Time: 06:12</span>
        </div>

        <div className="flex w-full max-w-2xl flex-col gap-4">
          <div className="relative flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-neutral-300 bg-white p-10 text-center shadow-sm">
            <span className={`${eyebrow} absolute left-5 top-4`}>Front</span>
            <button type="button" className="absolute right-5 top-4 text-xs text-neutral-600">☆ Flag</button>
            <div className="text-4xl font-semibold">{current.front}</div>
            <div className="flex aspect-video w-48 items-center justify-center rounded-lg bg-neutral-200 text-xs text-neutral-600">
              Optional image
            </div>
          </div>
          <div className="flex min-h-28 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-neutral-400 bg-white p-6 text-center">
            <span className={eyebrow}>Back (revealed after flip)</span>
            <div className="text-xl font-medium">{current.back}</div>
            <div className="text-sm text-neutral-600">Notes / example</div>
          </div>
        </div>

        <button type="button" className={`${btnSecondary} h-12 border-neutral-800 px-8 font-semibold`}>
          Flip card <Kbd>Space</Kbd>
        </button>

        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" className={`${btnSecondary} h-13 min-w-36 font-semibold`}>Missed it <Kbd>1</Kbd></button>
          <button type="button" className={`${btnPrimary} h-13 min-w-36`}>Got it <Kbd>2</Kbd></button>
        </div>
        <p className="max-w-xl text-center text-xs text-neutral-600">
          Later: spaced-repetition mode swaps these for Again / Hard / Good / Easy with next-review intervals.
        </p>
      </main>

      <footer className="flex flex-wrap justify-center gap-5 border-t border-neutral-200 bg-white px-6 py-3.5 text-xs text-neutral-600">
        <span><Kbd>Space</Kbd> flip</span>
        <span><Kbd>1</Kbd> / <Kbd>2</Kbd> grade</span>
        <span><Kbd>E</Kbd> edit</span>
        <span><Kbd>Z</Kbd> undo</span>
        <span><Kbd>Esc</Kbd> exit</span>
      </footer>
    </div>
  )
}
