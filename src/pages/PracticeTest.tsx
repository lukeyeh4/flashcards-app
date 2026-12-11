import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import CardList from '../components/CardList'
import Modal from '../components/Modal'
import Segmented from '../components/Segmented'
import SetupPanel, { setupRow } from '../components/SetupPanel'
import { filterCards, whichOptions, type Which } from '../components/StartPanel'
import { CloseButton } from '../components/XIcon'
import { decks, cardsForDeck, studySet, type Card, type StudySet } from '../data/sample'
import { shuffled } from '../study/session'
import { useStarred } from '../study/starred'
import { useFlashcardSettings } from '../settings/flashcardSettings'
import { useTestResults } from '../study/testResults'
import { useStudyTimer } from '../study/studyTime'
import NotFound from './NotFound'

// Practice test: one multiple-choice question at a time, then a score panel.
// Same language as the study page: bare header, square panels, ruled rows, one primary action.

type Question = { card: Card; prompt: string; answer: string; choices: string[] }
type Prompt = 'term' | 'definition'
type Count = '5' | '10' | 'all'
type Setup = { which: Which; prompt: Prompt; count: Count }

/**
 * One question per chosen card: show its term (or definition), pick the other side from four.
 * Wrong choices come from the same deck (or folder) first, then other decks.
 */
function buildQuestions(set: StudySet, cards: Card[], setup: Setup): Question[] {
  const side = (c: Card) => (setup.prompt === 'term' ? c.back : c.front)
  const own = set.cards
  const others = decks.filter((d) => !set.deckIds.includes(d.id)).flatMap((d) => cardsForDeck(d.id))
  const picked = shuffled(cards).slice(0, setup.count === 'all' ? undefined : Number(setup.count))
  return picked.map((card) => {
    const answer = side(card)
    const pool = [...shuffled(own.filter((c) => c.id !== card.id)), ...shuffled(others)].map(side)
    const wrong = [...new Set(pool)].filter((x) => x !== answer).slice(0, 3)
    return { card, prompt: setup.prompt === 'term' ? card.front : card.back, answer, choices: shuffled([answer, ...wrong]) }
  })
}

const countOptions: { value: Count; label: string }[] = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: 'all', label: 'All' },
]

const letters = ['A', 'B', 'C', 'D']

export default function PracticeTest() {
  const set = studySet(useParams())
  if (!set) {
    return (
      <div className="desk min-h-screen px-6 py-8 md:px-10">
        <NotFound what="deck or folder" />
      </div>
    )
  }
  // Keyed by deck/folder so switching starts a fresh test.
  return <Test key={set.path} set={set} />
}

/** Tests one deck, or every card in a folder. */
function Test({ set }: { set: StudySet }) {
  const navigate = useNavigate()
  const deckPath = set.path
  const { starred } = useStarred()
  /** Setup panel choices; `started` flips once Start is pressed. */
  // Starts from Settings › Practice tests defaults; changes here are for this test only.
  const { settings } = useFlashcardSettings()
  const [setup, setSetup] = useState<Setup>({ which: 'all', prompt: settings.testPrompt, count: settings.testCount })
  const [started, setStarted] = useState(false)
  const pool = filterCards(set.cards, setup.which, starred)
  const plannedCount = setup.count === 'all' ? pool.length : Math.min(pool.length, Number(setup.count))
  const [questions, setQuestions] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  /** Chosen answer per question (index into choices). */
  const [answers, setAnswers] = useState<(number | undefined)[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [missedOpen, setMissedOpen] = useState(false)
  const { addResult } = useTestResults()
  useStudyTimer(started && !submitted, set.id)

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
    const score = questions.filter((qq, i) => answers[i] !== undefined && qq.choices[answers[i]!] === qq.answer).length
    addResult({ deckId: set.id, score, total })
    setSubmitted(true)
  }
  function begin() {
    setQuestions(buildQuestions(set, pool, setup))
    setAnswers([])
    setIndex(0)
    setSubmitted(false)
    setStarted(true)
  }
  function retake() {
    setQuestions(buildQuestions(set, pool, setup))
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
      // Setup panel and results: leave other keys to their buttons.
      if (!started || submitted) return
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

  const correct = questions.filter((qq, i) => answers[i] !== undefined && qq.choices[answers[i]!] === qq.answer)
  const missed = questions.filter((qq) => !correct.includes(qq)).map((qq) => qq.card)

  return (
    <div className="stage flex min-h-screen flex-col text-neutral-900">
      <header className="flex items-center gap-2 px-4 pt-4 sm:px-6">
        <CloseButton onClick={() => navigate(deckPath)} label="Exit test" />
        <h1 className="min-w-0 flex-1 truncate px-2 text-[17px] font-extrabold">
          {set.name} <span className="font-semibold text-neutral-600">· Practice test</span>
        </h1>
        {started && !submitted && (
          <span className="px-2 text-[15px] font-bold text-neutral-600 tabular-nums" aria-live="polite">
            {answered} / {total} answered
          </span>
        )}
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-10">
        {!started ? (
          <SetupPanel
            title="Practice test"
            count={{ n: plannedCount, noun: 'question' }}
            onStart={begin}
          >
            <div className={setupRow}>
              <span>Cards</span>
              <Segmented label="Cards" value={setup.which} onChange={(which) => setSetup({ ...setup, which })} options={whichOptions} />
            </div>
            <div className={setupRow}>
              <span>Prompt</span>
              <Segmented
                label="Prompt"
                value={setup.prompt}
                onChange={(prompt) => setSetup({ ...setup, prompt })}
                options={[
                  { value: 'term', label: 'Term' },
                  { value: 'definition', label: 'Definition' },
                ]}
              />
            </div>
            <div className={setupRow}>
              <span>Questions</span>
              <Segmented label="Questions" value={setup.count} onChange={(count) => setSetup({ ...setup, count })} options={countOptions} />
            </div>
          </SetupPanel>
        ) : submitted ? (
          <section aria-labelledby="result-title" className="flex w-full max-w-lg animate-[card-in_250ms_ease-out] flex-col items-center gap-2 text-center motion-reduce:animate-none">
            <h2 id="result-title" className="text-xl font-extrabold text-neutral-600">Done</h2>
            <p className="text-[64px] leading-none font-extrabold tracking-tight tabular-nums">
              {correct.length} / {total}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {missed.length > 0 && (
                <button type="button" onClick={() => setMissedOpen(true)} className="key h-[52px] px-7 text-base">
                  See missed ({missed.length})
                </button>
              )}
              <button type="button" onClick={retake} className="key key-primary h-[52px] px-7 text-base">
                Retake
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Question navigator: answered = filled dot, current = ringed. */}
            <nav aria-label="Questions" className="flex flex-wrap justify-center gap-1">
              {questions.map((qq, i) => (
                <button
                  key={qq.card.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? 'step' : undefined}
                  aria-label={`Question ${i + 1}${answers[i] !== undefined ? ', answered' : ''}`}
                  className={`size-9 rounded-full text-[13px] font-bold tabular-nums ${
                    i === index ? 'inset text-neutral-900' : answers[i] !== undefined ? 'bg-ink/15 text-neutral-800 hover:bg-ink/25' : 'text-neutral-500 hover:bg-[rgb(90_60_30/0.08)]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </nav>

            <section aria-labelledby="q-prompt" className="flex w-full max-w-2xl flex-col items-center gap-9">
              <h2 id="q-prompt" className="text-center text-3xl leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere] sm:text-[46px]">{q.prompt}</h2>
              <div role="radiogroup" aria-labelledby="q-prompt" className="grid w-full grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                {q.choices.map((choice, i) => {
                  const on = answers[index] === i
                  return (
                    <button
                      key={choice}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => choose(i)}
                      className={`key min-h-[68px] justify-start! gap-3.5! px-4 py-3 text-left text-[17px] font-semibold! ${on ? 'outline-3 outline-offset-2 outline-ink' : ''}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-8 flex-none items-center justify-center rounded-[9px] text-sm font-extrabold ${on ? 'bg-ink text-white' : 'inset text-neutral-600'}`}
                      >
                        {letters[i]}
                      </span>
                      <span className="[overflow-wrap:anywhere]">{choice}</span>
                    </button>
                  )
                })}
              </div>
              <div className="flex w-full items-center gap-3">
                <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="quiet h-11 px-4 text-[15px] font-bold disabled:opacity-35">
                  Previous
                </button>
                <span className="flex-1" />
                {isLast ? (
                  <button type="button" onClick={() => submit()} className="key key-primary h-12 px-8 text-base">
                    Submit
                  </button>
                ) : (
                  <button type="button" onClick={() => go(index + 1)} className={`key h-12 px-8 text-base ${answers[index] !== undefined ? 'key-primary' : ''}`}>
                    Next
                  </button>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <Modal open={missedOpen} onClose={() => setMissedOpen(false)} title="Missed questions" width="max-w-md">
        <div className="max-h-96 overflow-y-auto px-5 pt-3 pb-4">
          <CardList columns="" cards={missed} />
        </div>
      </Modal>
    </div>
  )
}
