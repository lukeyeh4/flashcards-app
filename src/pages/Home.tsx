import { Link } from 'react-router-dom'
import DeckGrid from '../components/DeckGrid'
import { btnPrimary, btnSecondary, card, eyebrow } from '../components/ui'
import { decks } from '../data/sample'

export default function Home() {
  const resume = decks[0]
  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-wrap items-center gap-4">
        <h1 className="flex-1 text-3xl font-bold">Home</h1>
        <label className="flex h-11 w-full max-w-sm items-center gap-2 rounded-lg border border-neutral-300 px-3 text-sm text-neutral-600">
          <span className="sr-only">Search</span>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <input placeholder="Search all cards and decks  ( / )" className="min-w-0 flex-1 bg-transparent outline-none" />
        </label>
        <button type="button" className={btnSecondary}>Import</button>
        <button type="button" className={btnPrimary}>+ New deck</button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${card} flex flex-wrap items-center gap-4 p-5 sm:col-span-2`}>
          <div className="min-w-56 flex-1">
            <div className={eyebrow}>Continue where you left off</div>
            <div className="mt-1.5 text-lg font-semibold">{resume.name} · Flashcards</div>
            <div className="mt-1 text-sm text-neutral-600">{resume.cardCount} cards · last studied {resume.lastStudied}</div>
            <div className="mt-3 h-2 rounded bg-neutral-200">
              <div className="h-2 w-[38%] rounded bg-neutral-500" />
            </div>
          </div>
          <Link to={`/decks/${resume.id}/study`} className={btnPrimary}>Resume</Link>
        </div>
        <div className={`${card} p-5`}>
          <div className={eyebrow}>Studied today</div>
          <div className="mt-2 text-3xl font-bold">[ # ] cards</div>
          <div className="mt-1 text-sm text-neutral-600">[ # ] min</div>
        </div>
        <div className={`${card} p-5`}>
          <div className={eyebrow}>Streak</div>
          <div className="mt-2 text-3xl font-bold">[ # ] days</div>
          <div className="mt-1 text-sm text-neutral-600">Best: [ # ]</div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="flex-1 text-xl font-semibold">Your decks</h2>
          <button type="button" className={`${btnSecondary} h-9 px-3`}>Sort: Recent ▾</button>
          <button type="button" className={`${btnSecondary} h-9 px-3`}>Grid / List</button>
        </div>
        <DeckGrid />
      </section>
    </div>
  )
}
