import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import CardList from '../components/CardList'
import { keycapClass, keycapPrimaryClass } from '../components/Dropdown'
import Modal from '../components/Modal'
import { CloseButton } from '../components/XIcon'
import { cardsForDeck, deckById, decks, type Card } from '../data/sample'
import { shuffled } from '../study/session'
import { useTestResults } from '../study/testResults'

// Practice test: one multiple-choice question at a time, then a score panel.
// Same language as the study page: bare header, square panels, ruled rows, one primary action.

type Question = { card: Card; choices: string[] }

/** Each card's front is the prompt; choices are its back plus three other backs (same deck first). */
function buildQuestions(deckId: string): Question[] {
  const own = cardsForDeck(deckId)
  const others = decks.filter((d) => d.id !== deckId).flatMap((d) => cardsForDeck(d.id))
  return shuffled(own).map((card) => {
    const pool = [...shuffled(own.filter((c) => c.id !== card.id)), ...shuffled(others)].map((c) => c.back)
    const wrong = [...new Set(pool)].filter((b) => b !== card.back).slice(0, 3)
    return { card, choices: shuffled([card.back, ...wrong]) }
  })
}

const letters = ['A', 'B', 'C', 'D']

export default function PracticeTest() {
  const deck = deckById(useParams().deckId)
  // Keyed by deck so switching decks starts a fresh test.
  return <Test key={deck.id} deckId={deck.id} />
}

function Test({ deckId }: { deckId: string }) {
  const deck = deckById(deckId)
  const navigate = useNavigate()
  const deckPath = `/decks/${deck.id}`
  const [questions, setQuestions] = useState(() => buildQuestions(deck.id))
  const [index, setIndex] = useState(0)
  /** Chosen answer per question (index into choices). */
  const [answers, setAnswers] = useState<(number | undefined)[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [missedOpen, setMissedOpen] = useState(false)
  const { addResult } = useTestResults()

  const total = questions.length
  const q = questions[index]
  const isLast = index === total - 1
  const answered = answers.filter((a) => a !== undefined).length

  function choose(i: number) {
    const next = [...answers]
    next[index] = i
    setAnswers(next)
  }
  function go(to: number) {
    setIndex(Math.max(0, Math.min(total - 1, to)))
  }
  function submit() {
    const score = questions.filter((qq, i) => answers[i] !== undefined && qq.choices[answers[i]!] === qq.card.back).length
    addResult({ deckId: deck.id, score, total })
    setSubmitted(true)
  }
  function retake() {
    setQuestions(buildQuestions(deck.id))
    setAnswers([])
    setIndex(0)
    setSubmitted(false)
  }

  // Keys: 1–4 / A–D choose, ←/→ move, Enter next (submit on the last), Esc exits.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof HTMLElement && e.target.closest('dialog')) return
      const key = e.key.toLowerCase()
      if (key === 'escape') return navigate(deckPath)
      if (submitted) return
      const pick = ['1', '2', '3', '4'].indexOf(key) >= 0 ? Number(key) - 1 : ['a', 'b', 'c', 'd'].indexOf(key)
      if (pick >= 0 && pick < q.choices.length) choose(pick)
      else if (key === 'arrowleft') go(index - 1)
      else if (key === 'arrowright') go(index + 1)
      else if (key === 'enter' && !(e.target instanceof HTMLButtonElement)) {
        if (isLast) submit()
        else go(index + 1)
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const correct = questions.filter((qq, i) => answers[i] !== undefined && qq.choices[answers[i]!] === qq.card.back)
  const missed = questions.filter((qq) => !correct.includes(qq)).map((qq) => qq.card)

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <header className="flex items-center gap-3 border-b border-neutral-300 bg-white px-6 py-3">
        <h1 className="min-w-0 flex-1 truncate font-semibold">
          {deck.name} <span className="font-normal text-neutral-600">· Practice test</span>
        </h1>
        {!submitted && (
          <span className="text-sm text-neutral-600 tabular-nums" aria-live="polite">
            {answered} / {total} answered
          </span>
        )}
        <CloseButton onClick={() => navigate(deckPath)} label="Exit test" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10">
        {submitted ? (
          <section aria-labelledby="result-title" className="w-full max-w-lg animate-[card-in_250ms_ease-out] border border-neutral-300 bg-white motion-reduce:animate-none">
            <header className="border-b border-neutral-300 px-5 py-3">
              <h2 id="result-title" className="font-semibold">Test complete</h2>
            </header>
            <div className="px-5 py-6 text-4xl font-semibold tabular-nums">
              {correct.length} / {total} correct
            </div>
            <footer className="flex flex-wrap justify-end gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
              {missed.length > 0 && (
                <button type="button" onClick={() => setMissedOpen(true)} className={`inline-flex items-center ${keycapClass}`}>
                  View missed ({missed.length})
                </button>
              )}
              <button type="button" onClick={retake} className={`h-8 ${keycapPrimaryClass}`}>
                Retake
              </button>
            </footer>
          </section>
        ) : (
          <>
            {/* Question navigator: joined squares; answered = filled, current = thick bottom. */}
            <nav aria-label="Questions" className="flex flex-wrap justify-center">
              {questions.map((qq, i) => (
                <button
                  key={qq.card.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? 'step' : undefined}
                  aria-label={`Question ${i + 1}${answers[i] !== undefined ? ', answered' : ''}`}
                  className={`-ml-px size-8 border border-neutral-300 text-xs tabular-nums first:ml-0 ${
                    i === index ? 'relative z-[1] border-b-2 border-neutral-400 font-semibold' : 'text-neutral-600 hover:bg-neutral-50'
                  } ${answers[i] !== undefined ? 'bg-neutral-100' : 'bg-white'}`}
                >
                  {i + 1}
                </button>
              ))}
            </nav>

            <section aria-labelledby="q-prompt" className="w-full max-w-2xl border border-neutral-300 bg-white">
              <header className="border-b border-neutral-300 px-5 py-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  Question {index + 1} of {total}
                </div>
                <h2 id="q-prompt" className="mt-1.5 text-xl font-medium leading-snug">{q.card.front}</h2>
              </header>
              <div role="radiogroup" aria-labelledby="q-prompt">
                {q.choices.map((choice, i) => {
                  const on = answers[index] === i
                  return (
                    <button
                      key={choice}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => choose(i)}
                      className={`flex min-h-12 w-full items-center gap-3 border-b border-neutral-200 px-5 py-2.5 text-left text-sm last:border-b-0 ${
                        on ? 'bg-neutral-100 font-medium' : 'hover:bg-neutral-50'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-6 flex-none items-center justify-center border text-xs font-semibold ${
                          on ? 'border-neutral-900 bg-neutral-800 text-white' : 'border-neutral-300 text-neutral-600'
                        }`}
                      >
                        {letters[i]}
                      </span>
                      {choice}
                    </button>
                  )
                })}
              </div>
              <footer className="flex items-center gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
                <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={`inline-flex items-center ${keycapClass} disabled:opacity-40`}>
                  Previous
                </button>
                <span className="flex-1" />
                {isLast ? (
                  <button type="button" onClick={() => submit()} className={`h-8 ${keycapPrimaryClass}`}>
                    Submit
                  </button>
                ) : (
                  <button type="button" onClick={() => go(index + 1)} className={`inline-flex items-center ${keycapClass}`}>
                    Next
                  </button>
                )}
              </footer>
            </section>
          </>
        )}
      </main>

      <Modal open={missedOpen} onClose={() => setMissedOpen(false)} title="Missed questions" width="max-w-md">
        <div className="max-h-80 overflow-y-auto">
          <CardList cards={missed} />
        </div>
      </Modal>
    </div>
  )
}
