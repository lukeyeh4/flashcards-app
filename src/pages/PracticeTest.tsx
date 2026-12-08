import { Link, useParams } from 'react-router-dom'
import { btnPrimary, btnSecondary, eyebrow } from '../components/ui'
import { deckById } from '../data/sample'
import { XIcon } from '../components/XIcon'

const CURRENT = 7
const STARRED = 4
const questions = Array.from({ length: 20 }, (_, i) => i + 1)

function questionClass(n: number) {
  const base = 'h-10 rounded-md text-sm'
  if (n === CURRENT) return `${base} border-2 border-neutral-900 bg-white font-bold`
  if (n === STARRED) return `${base} border-2 border-dashed border-neutral-700 bg-neutral-300`
  if (n < CURRENT) return `${base} border border-neutral-500 bg-neutral-300`
  return `${base} border border-neutral-300 bg-white text-neutral-700`
}

const options = ['Mayflower Compact', 'Fundamental Orders of Connecticut', 'Albany Plan of Union', 'Halfway Covenant']

export default function PracticeTest() {
  const deck = deckById(useParams().deckId)
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <header className="flex flex-wrap items-center gap-4 border-b border-neutral-300 bg-white px-8 py-4">
        <Link to={`/decks/${deck.id}`} className={`${btnSecondary} h-10`}><XIcon size={12} /> Quit test</Link>
        <div className="min-w-60 flex-1">
          <div className="font-semibold">{deck.name} · Practice test</div>
          <div className="mt-0.5 text-sm text-neutral-600">20 questions · mixed types · typo tolerance on</div>
        </div>
        <div className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-semibold">⏱ 12:48</div>
        <Link to={`/decks/${deck.id}`} className={`${btnPrimary} h-10`}>Submit test</Link>
      </header>

      <div className="flex flex-1 flex-col gap-7 px-8 py-7 lg:flex-row">
        <aside className="flex flex-col gap-3 lg:w-56 lg:flex-none">
          <span className="text-sm font-semibold">Questions</span>
          <div className="grid grid-cols-5 gap-1.5">
            {questions.map((n) => (
              <button key={n} type="button" className={questionClass(n)} aria-current={n === CURRENT ? 'step' : undefined}>
                {n}
              </button>
            ))}
          </div>
          <div className="mt-1 flex flex-col gap-1.5 text-xs text-neutral-600">
            <span>■ Answered   □ Unanswered</span>
            <span>★ Starred for review</span>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-5">
          <section className="flex flex-col gap-4 rounded-2xl border border-neutral-300 bg-white p-7">
            <div className="flex items-center justify-between gap-3">
              <span className={eyebrow}>Question {CURRENT} of 20 · Multiple choice</span>
              <button type="button" className={`${btnSecondary} h-9 px-3`}>☆ Star</button>
            </div>
            <h1 className="text-xl font-semibold leading-snug">
              Which 1620 document established a framework for self-government among the Plymouth settlers?
            </h1>
            <fieldset className="flex flex-col gap-2.5">
              <legend className="sr-only">Answer choices</legend>
              {options.map((o, i) => (
                <label
                  key={o}
                  className={`flex min-h-13 items-center gap-3 rounded-xl px-4 ${
                    i === 0 ? 'border-2 border-neutral-800 bg-neutral-100' : 'border border-neutral-300'
                  }`}
                >
                  <input type="radio" name="answer" defaultChecked={i === 0} />
                  <span className="font-semibold text-neutral-600">{String.fromCharCode(65 + i)}</span>
                  {o}
                </label>
              ))}
            </fieldset>
          </section>

          <section className="flex flex-col gap-2.5 rounded-2xl border border-dashed border-neutral-400 bg-white px-7 py-5">
            <span className={eyebrow}>Other question layouts · Typed answer</span>
            <div className="font-medium">What was the first permanent English settlement in North America?</div>
            <label className="flex h-12 items-center rounded-lg border border-neutral-300 px-3.5">
              <span className="sr-only">Your answer</span>
              <input placeholder="Type your answer" className="min-w-0 flex-1 outline-none" />
            </label>
            <span className="text-xs text-neutral-600">Also: true / false, matching</span>
          </section>

          <div className="flex justify-between gap-3">
            <button type="button" className={btnSecondary}>← Previous</button>
            <button type="button" className={btnPrimary}>Next →</button>
          </div>
        </main>
      </div>
    </div>
  )
}
