import { useEffect, useReducer, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { btnPrimary, btnSecondary, card, eyebrow } from '../components/ui'
import { cardsForDeck, deckById, type Card } from '../data/sample'
import { isDone, missedIds, sessionReducer, startSession, type SessionState } from '../study/session'

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Seconds since mount, paused while `running` is false. */
function useElapsed(running: boolean) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [running])
  return seconds
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
}

export default function Study() {
  const deck = deckById(useParams().deckId)
  const navigate = useNavigate()
  const deckCards = cardsForDeck(deck.id)
  const byId = new Map(deckCards.map((c) => [c.id, c]))

  const [state, dispatch] = useReducer(sessionReducer, deckCards.map((c) => c.id), startSession)
  const done = isDone(state)
  const elapsed = useElapsed(!done)
  const current = done ? undefined : byId.get(state.order[state.index])

  const total = state.order.length
  const deckPath = `/decks/${deck.id}`

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      const key = e.key.toLowerCase()
      if (key === ' ' || key === 'enter') dispatch({ type: 'flip' })
      else if (key === '1') dispatch({ type: 'grade', grade: 'missed' })
      else if (key === '2') dispatch({ type: 'grade', grade: 'got' })
      else if (key === 'z') dispatch({ type: 'undo' })
      else if (key === 'e') navigate(`${deckPath}/cards/new`)
      else if (key === 'escape') navigate(deckPath)
      else return
      // Stop Space/Enter from also clicking a focused button or scrolling.
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, deckPath])

  // Deliberately bare: just the heading and the card. Keyboard still works
  // (Space flip, 1/2 grade, Z undo, E edit, Esc exit); add visible controls as needed.
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-300 bg-white px-8 py-4">
        <h1 className="font-semibold">{deck.name} · Flashcards</h1>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        {total === 0 ? (
          <EmptyDeck deckPath={deckPath} />
        ) : current ? (
          <FlipCard card={current} flipped={state.flipped} onFlip={() => dispatch({ type: 'flip' })} />
        ) : (
          <Summary
            state={state}
            byId={byId}
            elapsed={elapsed}
            deckPath={deckPath}
            onStudyMissed={() => dispatch({ type: 'restart', ids: missedIds(state) })}
            onRestart={() => dispatch({ type: 'restart', ids: deckCards.map((c) => c.id) })}
          />
        )}
      </main>
    </div>
  )
}

function FlipCard({ card: c, flipped, onFlip }: { card: Card; flipped: boolean; onFlip: () => void }) {
  // Each face shows only its own text: nothing else on the card.
  const face =
    'col-start-1 row-start-1 flex items-center justify-center rounded-2xl border border-neutral-300 bg-white p-10 text-center text-3xl font-medium shadow-sm backface-hidden sm:text-4xl'
  return (
    <button
      type="button"
      onClick={onFlip}
      aria-label={flipped ? `Answer: ${c.back}. Click to show the question.` : `Question: ${c.front}. Click to reveal the answer.`}
      className="w-full max-w-2xl perspective-[1200px]"
    >
      <div
        className={`grid aspect-[3/2] transition-transform duration-500 transform-3d motion-reduce:transition-none ${flipped ? 'rotate-y-180' : ''}`}
      >
        <div className={face}>{c.front}</div>
        <div className={`${face} rotate-y-180`}>{c.back}</div>
      </div>
    </button>
  )
}

function Summary({
  state,
  byId,
  elapsed,
  deckPath,
  onStudyMissed,
  onRestart,
}: {
  state: SessionState
  byId: Map<string, Card>
  elapsed: number
  deckPath: string
  onStudyMissed: () => void
  onRestart: () => void
}) {
  const missed = missedIds(state)
  const total = state.order.length
  const got = total - missed.length
  return (
    <section className={`${card} flex w-full max-w-2xl flex-col gap-5 p-8`} aria-label="Session summary">
      <div>
        <div className={eyebrow}>Session complete</div>
        <div className="mt-2 text-3xl font-bold">
          {got} / {total} correct · {Math.round((got / total) * 100)}%
        </div>
        <div className="mt-1 text-sm text-neutral-600">Time: {formatTime(elapsed)}</div>
      </div>

      {missed.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="text-sm font-semibold">Missed cards</div>
          <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-300">
            {missed.map((id) => {
              const c = byId.get(id)!
              return (
                <li key={id} className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-3 text-sm">
                  <span className="font-medium">{c.front}</span>
                  <span className="text-neutral-600">{c.back}</span>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-neutral-700">You got every card. Nice work.</p>
      )}

      <div className="flex flex-wrap gap-2">
        {missed.length > 0 && (
          <button type="button" onClick={onStudyMissed} className={btnPrimary}>
            Study missed cards ({missed.length})
          </button>
        )}
        <button type="button" onClick={onRestart} className={missed.length > 0 ? btnSecondary : btnPrimary}>
          Restart deck
        </button>
        <Link to={deckPath} className={btnSecondary}>Back to deck</Link>
      </div>
    </section>
  )
}

function EmptyDeck({ deckPath }: { deckPath: string }) {
  return (
    <div className={`${card} flex max-w-md flex-col items-center gap-4 p-8 text-center`}>
      <p className="text-neutral-700">This deck has no cards yet.</p>
      <Link to={`${deckPath}/cards/new`} className={btnPrimary}>+ Add card</Link>
    </div>
  )
}
