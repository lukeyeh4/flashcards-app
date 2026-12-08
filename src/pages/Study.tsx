import { useEffect, useReducer, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { btnPrimary, btnSecondary, card, eyebrow } from '../components/ui'
import { cardsForDeck, deckById, type Card } from '../data/sample'
import { isDone, missedIds, sessionReducer, startSession, type SessionState } from '../study/session'

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="rounded border border-b-2 border-neutral-400 bg-white px-1.5 text-[11px] font-normal text-neutral-700">
      {children}
    </kbd>
  )
}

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

  const missed = state.grades.filter((g) => g === 'missed').length
  const got = state.grades.length - missed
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

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <header className="flex flex-wrap items-center gap-4 border-b border-neutral-300 bg-white px-8 py-4">
        <Link to={deckPath} className={`${btnSecondary} h-10`}>✕ Exit</Link>
        <div className="min-w-60 flex-1">
          <h1 className="font-semibold">{deck.name} · Flashcards</h1>
          <div className="mt-1.5 flex items-center gap-2.5">
            <div
              className="h-1.5 flex-1 rounded bg-neutral-200"
              role="progressbar"
              aria-label="Session progress"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={state.index}
            >
              <div className="h-1.5 rounded bg-neutral-500 transition-[width]" style={{ width: `${total ? (state.index / total) * 100 : 0}%` }} />
            </div>
            <span className="text-sm text-neutral-600">{Math.min(state.index, total)} / {total}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'undo' })}
            disabled={state.index === 0}
            className={`${btnSecondary} h-10 px-3 disabled:opacity-40`}
          >
            ↶ Undo
          </button>
          <Link to={`${deckPath}/cards/new`} className={`${btnSecondary} h-10 px-3`}>✎ Edit card</Link>
          <button
            type="button"
            onClick={() => dispatch({ type: 'shuffle' })}
            disabled={done}
            className={`${btnSecondary} h-10 px-3 disabled:opacity-40`}
          >
            Shuffle
          </button>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-7 px-6 py-10">
        <div className="flex gap-4 text-sm text-neutral-600" aria-live="polite">
          <span>Missed: {missed}</span><span>·</span><span>Got it: {got}</span><span>·</span><span>Time: {formatTime(elapsed)}</span>
        </div>

        {total === 0 ? (
          <EmptyDeck deckPath={deckPath} />
        ) : current ? (
          <>
            <FlipCard card={current} flipped={state.flipped} onFlip={() => dispatch({ type: 'flip' })} />

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => dispatch({ type: 'grade', grade: 'missed' })}
                disabled={!state.flipped}
                className={`${btnSecondary} h-13 min-w-36 font-semibold disabled:opacity-40`}
              >
                Missed it <Kbd>1</Kbd>
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'grade', grade: 'got' })}
                disabled={!state.flipped}
                className={`${btnPrimary} h-13 min-w-36 disabled:opacity-40`}
              >
                Got it <Kbd>2</Kbd>
              </button>
            </div>
            <p className="text-center text-xs text-neutral-600">
              {state.flipped ? 'How did you do?' : 'Reveal the answer, then grade yourself.'}
            </p>
          </>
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

      <footer className="flex flex-wrap justify-center gap-5 border-t border-neutral-200 bg-white px-6 py-3.5 text-xs text-neutral-600">
        <span><Kbd>Space</Kbd> flip</span>
        <span><Kbd>1</Kbd> / <Kbd>2</Kbd> grade</span>
        <span><Kbd>Z</Kbd> undo</span>
        <span><Kbd>E</Kbd> edit</span>
        <span><Kbd>Esc</Kbd> exit</span>
      </footer>
    </div>
  )
}

function FlipCard({ card: c, flipped, onFlip }: { card: Card; flipped: boolean; onFlip: () => void }) {
  const face = 'col-start-1 row-start-1 flex flex-col items-center justify-center gap-3 rounded-2xl border border-neutral-300 bg-white p-10 text-center shadow-sm backface-hidden'
  return (
    <button
      type="button"
      onClick={onFlip}
      aria-label={flipped ? `Answer: ${c.back}. Click to show the question.` : `Question: ${c.front}. Click to reveal the answer.`}
      className="w-full max-w-2xl perspective-[1200px]"
    >
      <div
        className={`grid min-h-72 transition-transform duration-500 transform-3d motion-reduce:transition-none ${flipped ? 'rotate-y-180' : ''}`}
      >
        <div className={face}>
          <span className={`${eyebrow} self-start`}>Front</span>
          <div className="flex flex-1 items-center text-3xl font-semibold sm:text-4xl">{c.front}</div>
          <span className="text-xs text-neutral-600">Click or press Space to reveal</span>
        </div>
        <div className={`${face} rotate-y-180`}>
          <span className={`${eyebrow} self-start`}>Back</span>
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <div className="text-sm text-neutral-600">{c.front}</div>
            <div className="text-2xl font-medium sm:text-3xl">{c.back}</div>
          </div>
          <span className="text-xs text-neutral-600">Click or press Space to see the front</span>
        </div>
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
