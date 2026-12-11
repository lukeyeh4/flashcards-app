import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import CardList from '../components/CardList'
import Modal from '../components/Modal'
import PlaceholderButton from '../components/PlaceholderButton'
import Segmented from '../components/Segmented'
import SetupPanel, { setupRow } from '../components/SetupPanel'
import { filterCards, whichOptions, type Which } from '../components/StartPanel'
import { EVENTS_PER_QUESTION, MIN_EVENTS, TimelineList, datedEvents, inOrder, pickEvents, type Spread, type TimelineEvent } from '../components/TimelineQuestion'
import { CloseButton } from '../components/XIcon'
import { aiChoicesFor, getApiKey, type AiProblem, type ChoiceItem } from '../data/aiChoices'
import { decks, cardsForDeck, studySet, type Card, type StudySet } from '../data/sample'
import { shuffled } from '../study/session'
import { useStarred } from '../study/starred'
import { useFlashcardSettings } from '../settings/flashcardSettings'
import { useTestResults } from '../study/testResults'
import { useStudyTimer } from '../study/studyTime'
import NotFound from './NotFound'

// Practice test: one question at a time, then a score panel. Questions are multiple choice, or
// (for decks with dated cards) Timeline: put events in chronological order. Every question is worth one.
// Same language as the study page: bare header, paper panels, one primary action.

type ChoiceQuestion = { kind: 'choice'; card: Card; prompt: string; answer: string; choices: string[] }
type OrderQuestion = { kind: 'order'; events: TimelineEvent[] }
type Question = ChoiceQuestion | OrderQuestion
/** Multiple choice: index into choices. Timeline: the events in the order the user left them. */
type Answer = number | TimelineEvent[] | undefined
type Prompt = 'term' | 'definition'
type Count = '5' | '10' | 'all'
type Kind = 'choice' | 'order' | 'mixed'
type Setup = { which: Which; prompt: Prompt; count: Count; kind: Kind; spread: Spread }

/** How many of each kind a test gets. Mixed: about one Timeline question in five. */
function plan(setup: Setup, cards: number, dates: number): { choice: number; order: number } {
  const timeline = dates >= MIN_EVENTS
  const kind = timeline ? setup.kind : 'choice'
  if (kind === 'order') return { choice: 0, order: setup.count === 'all' ? Math.max(1, Math.floor(dates / Math.min(EVENTS_PER_QUESTION, dates))) : Number(setup.count) }
  const total = setup.count === 'all' ? cards : Math.min(cards, Number(setup.count))
  if (kind === 'choice') return { choice: total, order: 0 }
  const order = Math.ceil(total / 5)
  return { choice: total - order, order }
}

/**
 * Multiple choice: show a card's term (or definition), pick the other side from four.
 * Wrong choices come from the same deck (or folder) first, then other decks.
 * Timeline: 4–5 dated cards to order, each question preferring cards the others didn't use.
 */
function buildQuestions(set: StudySet, cards: Card[], setup: Setup): Question[] {
  const side = (c: Card) => (setup.prompt === 'term' ? c.back : c.front)
  const own = set.cards
  const others = decks.filter((d) => !set.deckIds.includes(d.id)).flatMap((d) => cardsForDeck(d.id))
  const dates = datedEvents(cards).length
  const counts = plan(setup, cards.length, dates)
  const choice: Question[] = shuffled(cards)
    .slice(0, counts.choice)
    .map((card) => {
      const answer = side(card)
      const pool = [...shuffled(own.filter((c) => c.id !== card.id)), ...shuffled(others)].map(side)
      const wrong = [...new Set(pool)].filter((x) => x !== answer).slice(0, 3)
      return { kind: 'choice', card, prompt: setup.prompt === 'term' ? card.front : card.back, answer, choices: shuffled([answer, ...wrong]) }
    })
  const used = new Set<string>()
  const order: Question[] = Array.from({ length: counts.order }, () => {
    const events = pickEvents(cards, Math.min(EVENTS_PER_QUESTION, dates), setup.spread, used)
    events.forEach((e) => used.add(e.card.id))
    return { kind: 'order', events }
  })
  return shuffled([...choice, ...order])
}

/**
 * Swaps in Claude's wrong answers (saved or new) where it has them; the rest keep the deck's.
 * The correct answer stays the card's, at most with its formatting matched (checked in aiChoices.ts).
 */
async function withAiChoices(set: StudySet, questions: Question[], prompt: Prompt, signal: AbortSignal): Promise<{ questions: Question[]; problem?: AiProblem }> {
  const side = prompt === 'term' ? 'definition' : 'term'
  const items: ChoiceItem[] = questions.flatMap((q) => (q.kind === 'choice' ? [{ cardId: q.card.id, side, prompt: q.prompt, answer: q.answer }] : []))
  if (!items.length) return { questions }
  const examples = shuffled(set.cards)
    .slice(0, 12)
    .map((c) => (prompt === 'term' ? c.back : c.front).slice(0, 200))
  const { choices, problem } = await aiChoicesFor(items, { deck: set.name, examples }, signal)
  return {
    problem,
    questions: questions.map((q) => {
      const ai = q.kind === 'choice' && choices.get(`${q.card.id}:${side}`)
      return q.kind === 'choice' && ai ? { ...q, answer: ai.answer, choices: shuffled([ai.answer, ...ai.wrong]) } : q
    }),
  }
}

const problemText: Record<AiProblem, string> = {
  key: 'Claude didn’t accept your API key, so these choices are from your deck.',
  offline: 'You’re offline, so these choices are from your deck.',
  failed: 'Couldn’t reach Claude, so these choices are from your deck.',
}

function isCorrect(q: Question, a: Answer): boolean {
  if (q.kind === 'choice') return typeof a === 'number' && q.choices[a] === q.answer
  const events = Array.isArray(a) ? a : q.events
  return inOrder(events).size === events.length
}

const countOptions: { value: Count; label: string }[] = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: 'all', label: 'All' },
]
const kindOptions: { value: Kind; label: string }[] = [
  { value: 'choice', label: 'Multiple choice' },
  { value: 'order', label: 'Timeline' },
  { value: 'mixed', label: 'Mixed' },
]
const spreadOptions: { value: Spread; label: string }[] = [
  { value: 'mixed', label: 'Any' },
  { value: 'close', label: 'Close together' },
]

const letters = ['A', 'B', 'C', 'D']

/** The prompt steps down in size as it gets longer (a definition can be a paragraph). */
function promptClass(text: string): string {
  const sizes = ['text-3xl sm:text-[46px]', 'text-2xl sm:text-[34px]', 'text-xl sm:text-[26px]', 'text-lg sm:text-xl']
  return sizes[[100, 250, 500].filter((n) => text.length > n).length]
}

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
  /** Can this deck or folder have Timeline questions at all? (Decides whether Type shows.) */
  const hasTimeline = datedEvents(set.cards).length >= MIN_EVENTS
  /** Setup panel choices; `started` flips once Start is pressed. */
  // Starts from Settings › Practice tests defaults; changes here are for this test only.
  const { settings } = useFlashcardSettings()
  const [setup, setSetup] = useState<Setup>({ which: 'all', prompt: settings.testPrompt, count: settings.testCount, kind: hasTimeline ? 'mixed' : 'choice', spread: 'mixed' })
  const [started, setStarted] = useState(false)
  const pool = filterCards(set.cards, setup.which, starred)
  const counts = plan(setup, pool.length, datedEvents(pool).length)
  const plannedCount = counts.choice + counts.order
  const kind = hasTimeline ? setup.kind : 'choice'
  const [questions, setQuestions] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [missedOpen, setMissedOpen] = useState(false)
  /** Waiting on Claude for answer choices; aborting uses the deck's. */
  const [preparing, setPreparing] = useState<AbortController | null>(null)
  const [aiProblem, setAiProblem] = useState<AiProblem>()
  const preparingRef = useRef<AbortController | null>(null)
  preparingRef.current = preparing
  useEffect(() => () => preparingRef.current?.abort(), []) // leaving the page stops the request
  const { addResult } = useTestResults()
  /** True while a timeline card is picked up (keyboard drag uses Space, arrows and Esc). */
  const dragging = useRef(false)
  useStudyTimer(started && !submitted, set.id)

  const total = questions.length
  const q = questions[index]
  const isLast = index === total - 1
  const answered = answers.filter((a) => a !== undefined).length

  function answer(a: Answer) {
    const next = [...answers]
    next[index] = a
    setAnswers(next)
  }
  function go(to: number) {
    setIndex(Math.max(0, Math.min(total - 1, to)))
  }
  function submit() {
    const score = questions.filter((qq, i) => isCorrect(qq, answers[i])).length
    addResult({ deckId: set.id, score, total })
    setSubmitted(true)
  }
  async function begin() {
    let built = buildQuestions(set, pool, setup)
    setAiProblem(undefined)
    if (settings.aiChoices) {
      const controller = new AbortController()
      // The waiting screen only shows when Claude may be asked; saved choices load instantly.
      if (getApiKey()) setPreparing(controller)
      const ai = await withAiChoices(set, built, setup.prompt, controller.signal).catch(() => ({ questions: built, problem: 'failed' as const }))
      setPreparing(null)
      if (!controller.signal.aborted) {
        built = ai.questions
        setAiProblem(ai.problem)
      }
    }
    setQuestions(built)
    setAnswers([])
    setIndex(0)
    setSubmitted(false)
    setStarted(true)
  }

  // Keys: 1–4 / A–D choose, ←/→ move, Enter next (submit on the last), Esc exits.
  // A picked-up timeline card owns the keys until it's dropped.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || dragging.current || e.defaultPrevented) return
      if (e.target instanceof HTMLElement && e.target.closest('dialog')) return
      const onEvent = e.target instanceof HTMLElement && e.target.closest('[data-event]')
      const key = e.key.toLowerCase()
      if (key === 'escape') return navigate(deckPath)
      // Setup panel and results: leave other keys to their buttons.
      if (!started || submitted) return
      const pick = ['1', '2', '3', '4'].indexOf(key) >= 0 ? Number(key) - 1 : ['a', 'b', 'c', 'd'].indexOf(key)
      if (q.kind === 'choice' && pick >= 0 && pick < q.choices.length) answer(pick)
      else if (key === 'arrowleft') go(index - 1)
      else if (key === 'arrowright') go(index + 1)
      else if (key === 'enter' && !(e.target instanceof HTMLButtonElement) && !onEvent) {
        if (isLast) submit()
        else go(index + 1)
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const correct = questions.map((qq, i) => isCorrect(qq, answers[i]))
  const score = correct.filter(Boolean).length
  const missedCards = questions.flatMap((qq, i) => (qq.kind === 'choice' && !correct[i] ? [qq.card] : []))
  const missedOrders = questions.flatMap((qq, i) => (qq.kind === 'order' && !correct[i] ? [(answers[i] as TimelineEvent[] | undefined) ?? qq.events] : []))
  const missedCount = missedCards.length + missedOrders.length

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
        {preparing ? (
          <section aria-live="polite" className="flex flex-col items-center gap-6 text-center">
            <p className="text-xl font-extrabold text-neutral-700 motion-safe:animate-pulse">Writing answer choices…</p>
            <button type="button" onClick={() => preparing.abort()} className="key h-[52px] px-7 text-base">
              Use deck answers
            </button>
          </section>
        ) : !started ? (
          <SetupPanel title="Practice test" count={{ n: plannedCount, noun: 'question' }} onStart={begin}>
            {hasTimeline && (
              <div className={setupRow}>
                <span>Type</span>
                <Segmented label="Type" value={setup.kind} onChange={(k) => setSetup({ ...setup, kind: k })} options={kindOptions} />
              </div>
            )}
            <div className={setupRow}>
              <span>Cards</span>
              <Segmented label="Cards" value={setup.which} onChange={(which) => setSetup({ ...setup, which })} options={whichOptions} />
            </div>
            {kind !== 'order' && (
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
            )}
            {kind !== 'choice' && (
              <div className={setupRow}>
                <span>Dates</span>
                <Segmented label="Dates" value={setup.spread} onChange={(spread) => setSetup({ ...setup, spread })} options={spreadOptions} />
              </div>
            )}
            <div className={setupRow}>
              <span>Questions</span>
              <Segmented label="Questions" value={setup.count} onChange={(count) => setSetup({ ...setup, count })} options={countOptions} />
            </div>
          </SetupPanel>
        ) : submitted ? (
          <section aria-labelledby="result-title" className="flex w-full max-w-lg animate-[card-in_250ms_ease-out] flex-col items-center gap-2 text-center motion-reduce:animate-none">
            <h2 id="result-title" className="text-xl font-extrabold text-neutral-600">Done</h2>
            <p className="text-[64px] leading-none font-extrabold tracking-tight tabular-nums">
              {score} / {total}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {missedCount > 0 && (
                <button type="button" onClick={() => setMissedOpen(true)} className="key h-[52px] px-7 text-base">
                  See missed ({missedCount})
                </button>
              )}
              <button type="button" onClick={begin} className="key key-primary h-[52px] px-7 text-base">
                Retake
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Question navigator: answered = filled dot, current = ringed. */}
            <nav aria-label="Questions" className="flex flex-wrap justify-center gap-1">
              {questions.map((_, i) => (
                <button
                  key={i}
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
            {aiProblem && <p className="-mt-4 text-center text-sm text-neutral-500">{problemText[aiProblem]}</p>}

            <section key={index} aria-labelledby="q-prompt" className="flex w-full max-w-2xl flex-col items-center gap-9">
              {q.kind === 'choice' ? (
                <>
                  <h2 id="q-prompt" className={`text-center leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere] ${promptClass(q.prompt)}`}>{q.prompt}</h2>
                  <div role="radiogroup" aria-labelledby="q-prompt" className="grid w-full grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                    {q.choices.map((choice, i) => {
                      const on = answers[index] === i
                      return (
                        <button
                          key={choice}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => answer(i)}
                          className={`key group min-h-[68px] justify-start! gap-3.5! px-4 py-3 text-left text-[17px] font-semibold! ${on ? 'outline-3 outline-offset-2 outline-ink' : ''}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`flex size-8 flex-none items-center justify-center rounded-[9px] text-sm font-extrabold ${on ? 'bg-ink text-white' : 'inset text-neutral-600'}`}
                          >
                            {letters[i]}
                          </span>
                          {/* Long answers stop at 4 lines (full text: hover title, focus, screen readers). */}
                          <span title={choice.length > 160 ? choice : undefined} className="line-clamp-4 [overflow-wrap:anywhere] group-focus-visible:line-clamp-none">
                            {choice}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </>
              ) : (
                <>
                  <h2 id="q-prompt" className="text-center text-3xl leading-tight font-extrabold tracking-tight sm:text-[40px]">Put these in order</h2>
                  <div className="-mt-5 text-[15px] font-semibold text-neutral-600">Earliest at the top</div>
                  <div className="w-full">
                    <TimelineList events={(answers[index] as TimelineEvent[] | undefined) ?? q.events} onChange={answer} draggingRef={dragging} />
                  </div>
                </>
              )}
              <div className="flex w-full items-center gap-3">
                <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="quiet h-11 px-4 text-[15px] font-bold disabled:opacity-35">
                  Previous
                </button>
                <span className="flex-1" />
                <PlaceholderButton label="Don’t know" />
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

      <Modal open={missedOpen} onClose={() => setMissedOpen(false)} title="Missed questions" width="max-w-lg">
        <div className="flex max-h-[70vh] flex-col gap-8 overflow-y-auto px-5 pt-3 pb-5">
          {/* Built only after submitting: during the test these would be live copies of the questions. */}
          {submitted && missedOrders.map((events, i) => (
            <section key={i} aria-label={`Timeline question ${i + 1}`} className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[15px] font-extrabold">Your order</h3>
                <PlaceholderButton label="I was right" className="h-9 text-sm" />
              </div>
              <TimelineList events={events} onChange={() => {}} result={inOrder(events)} centered={false} />
            </section>
          ))}
          {submitted && missedCards.length > 0 && <CardList columns="" cards={missedCards} action={() => <PlaceholderButton label="I was right" className="h-9 text-sm" />} />}
        </div>
      </Modal>
    </div>
  )
}
