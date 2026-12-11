import { useEffect, useReducer, useRef, useState, type ReactNode, type Ref } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import CustomSessionDialog, { type Front, type SessionConfig } from '../components/CustomSessionDialog'
import Dropdown, { keycapPrimaryClass, menuItemClass, menuLabelClass } from '../components/Dropdown'
import { stackShadow } from '../components/Stacks'
import Modal from '../components/Modal'
import CardDialog from '../components/CardDialog'
import CardList from '../components/CardList'
import CardText from '../components/CardText'
import SettingsCog from '../components/SettingsCog'
import StarButton from '../components/StarButton'
import StartPanel from '../components/StartPanel'
import { useOverflows } from '../components/useOverflows'
import NotFound from './NotFound'
import { CloseButton, XIcon } from '../components/XIcon'
import { useStarred } from '../study/starred'
import { studyMethods } from '../study/methods'
import FlashcardSettingsDialog from '../components/FlashcardSettingsDialog'
import { useFlashcardSettings, type FlashcardSettings, type TextSize } from '../settings/flashcardSettings'
import { cardById, decks, recordAnswer, removeAnswer, studySet, type Card, type StudySet } from '../data/sample'
import { isDone, sessionReducer, shuffled, startSession, stillLearning, type SessionState } from '../study/session'
import { recordReview, unrecordReview, useStudyTimer } from '../study/studyTime'

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Seconds counted while `running`; back to 0 when `round` changes. */
function useElapsed(running: boolean, round: number) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => setSeconds(0), [round])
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
  const set = studySet(useParams())
  if (!set) {
    return (
      <div className="min-h-screen px-6 py-8 md:px-10">
        <NotFound what="deck or folder" />
      </div>
    )
  }
  // Keyed by deck/folder so switching from the heading starts a fresh session.
  return <StudySession key={set.path} set={set} />
}

/** Studies one deck, or every card in a folder. */
function StudySession({ set }: { set: StudySet }) {
  const navigate = useNavigate()
  const deckIds = set.cards.map((c) => c.id)
  /** Is this the deck being studied (for the Switch deck menu)? */
  const isCurrent = (id: string) => set.kind === 'deck' && set.id === id

  const [customOpen, setCustomOpen] = useState(false)
  /** False while the start panel shows; becomes true once a session begins. */
  const [started, setStarted] = useState(false)
  const startedRef = useRef(started)
  startedRef.current = started
  const [missedOpen, setMissedOpen] = useState(false)
  /** Set while studying a custom session instead of the whole deck. */
  const [custom, setCustom] = useState<SessionConfig | null>(null)
  const { settings, update } = useFlashcardSettings()
  const { starred, toggleStar } = useStarred()
  // New sessions start with the saved settings.
  const [state, dispatch] = useReducer(sessionReducer, deckIds, (ids) =>
    startSession(settings.shuffle ? shuffled(ids) : ids, settings.repeatMissed),
  )
  const done = isDone(state)
  const elapsed = useElapsed(started && !done, state.round)
  useStudyTimer(started && !done, set.id)

  // Settings › Auto-flip: an unflipped card turns over on its own after a few seconds.
  const showingId = started && !done ? state.order[state.index] : undefined
  useEffect(() => {
    if (!showingId || state.flipped || settings.autoFlip === 0) return
    const t = setTimeout(() => dispatch({ type: 'flip' }), settings.autoFlip * 1000)
    return () => clearTimeout(t)
  }, [showingId, state.index, state.flipped, settings.autoFlip])

  // Settings › Read cards aloud: speak the side that's showing.
  useEffect(() => {
    if (!settings.readAloud || !showingId || typeof speechSynthesis === 'undefined') return
    const c = cardById.get(showingId)
    if (!c) return
    const termFirst = settings.front === 'term'
    const text = state.flipped === termFirst ? c.back : c.front
    speechSynthesis.cancel()
    speechSynthesis.speak(new SpeechSynthesisUtterance(text))
    return () => speechSynthesis.cancel()
  }, [settings.readAloud, settings.front, showingId, state.index, state.flipped])
  const current = done ? undefined : cardById.get(state.order[state.index])
  const [settingsOpen, setSettingsOpen] = useState(false)
  /** Card being edited (E), in the card dialog over the session. */
  const [editing, setEditing] = useState<Card | null>(null)
  function closeEditor() {
    // Deleted from the dialog: skip it for the rest of the session.
    if (editing && !cardById.has(editing.id)) dispatch({ type: 'drop', id: editing.id })
    setEditing(null)
  }
  const front: Front = settings.front
  /** The session's cards in their unshuffled order. */
  const baseIds = custom?.ids ?? deckIds
  const orderedIds = (ids: string[]) => (settings.shuffle ? shuffled(ids) : ids)

  function updateSettings(patch: Partial<FlashcardSettings>) {
    update(patch)
    if (patch.shuffle !== undefined) dispatch(patch.shuffle ? { type: 'shuffle' } : { type: 'unshuffle', ids: baseIds })
    if (patch.repeatMissed !== undefined) dispatch({ type: 'setRepeatMissed', on: patch.repeatMissed })
  }

  const cardRef = useRef<HTMLButtonElement>(null)
  // After starting a custom session, put focus on the card so Space/1/2 work right away.
  // (Runs after the dialog's own effect has closed it and restored focus elsewhere.)
  useEffect(() => {
    if (custom) cardRef.current?.focus()
  }, [custom])
  // Same after closing settings, instead of leaving focus on the cog.
  const settingsWasOpen = useRef(false)
  useEffect(() => {
    if (settingsWasOpen.current && !settingsOpen) cardRef.current?.focus()
    settingsWasOpen.current = settingsOpen
  }, [settingsOpen])

  function startCustom(config: SessionConfig) {
    setStarted(true)
    setCustom(config)
    // The custom dialog's choices become the current flashcard settings.
    update({ front: config.front, repeatMissed: config.repeatMissed, shuffle: config.shuffled })
    dispatch({ type: 'restart', ids: config.ids, repeatMissed: config.repeatMissed })
  }

  function startBasic(ids: string[]) {
    setStarted(true)
    dispatch({ type: 'restart', ids: orderedIds(ids), repeatMissed: settings.repeatMissed })
    // Card mounts on this render; focus it so Space works straight away.
    requestAnimationFrame(() => cardRef.current?.focus())
  }

  /** The next round: only the cards still learning, same session (time and known count carry on). */
  function nextRound() {
    dispatch({ type: 'nextRound', ids: orderedIds(stillLearning(state)) })
    requestAnimationFrame(() => cardRef.current?.focus())
  }

  function studyWholeDeck() {
    setCustom(null)
    dispatch({ type: 'restart', ids: orderedIds(deckIds) })
  }

  const deckPath = set.path

  // The key handler below is registered once; read the current card through a ref.
  const currentIdRef = useRef<string | undefined>(undefined)
  currentIdRef.current = current?.id

  /** Copy of the card being graded, sliding off over the next one (right = got, left = missed). */
  const [leaving, setLeaving] = useState<{ key: number; text: string; html?: string; dir: 'left' | 'right' } | null>(null)
  function grade(g: 'missed' | 'got') {
    // Grading needs the answer seen first (same rule as the reducer).
    if (!current || !state.flipped) return
    // The flipped card shows its back, or its front when Front is Definition.
    const [text, html] = front === 'definition' ? [current.front, current.frontHtml] : [current.back, current.backHtml]
    setLeaving((l) => ({ key: (l?.key ?? 0) + 1, text, html, dir: g === 'got' ? 'right' : 'left' }))
    dispatch({ type: 'grade', grade: g })
    recordReview(g)
    answerIds.current.push(recordAnswer(current.id, g) ?? '')
  }

  // Review-log ids for this round's grades, in order, so undo can take the last one back.
  const answerIds = useRef<string[]>([])
  const stateRef = useRef(state)
  stateRef.current = state
  // A restart (or undoing every grade) empties the round.
  useEffect(() => {
    if (state.grades.length === 0) answerIds.current = []
  }, [state.grades.length])
  function undo() {
    const last = stateRef.current.grades.at(-1)
    if (!last) return
    dispatch({ type: 'undo' })
    unrecordReview(last)
    const id = answerIds.current.pop()
    if (id) removeAnswer(id)
  }
  const gradeRef = useRef(grade)
  gradeRef.current = grade
  const undoRef = useRef(undo)
  undoRef.current = undo

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      // Leave keys alone inside the heading menus (Space opens a menu, Esc closes it).
      if (e.target instanceof HTMLElement && e.target.closest('header, dialog')) return
      const key = e.key.toLowerCase()
      // Start panel: only Esc (exit); leave other keys to its controls (Enter on Start, etc.).
      if (!startedRef.current) {
        if (key === 'escape') navigate(deckPath)
        return
      }
      if (key === ' ' || key === 'enter') dispatch({ type: 'flip' })
      else if (key === '1' || key === 'arrowleft') gradeRef.current('missed')
      else if (key === '2' || key === 'arrowright') gradeRef.current('got')
      else if (key === 'z') undoRef.current()
      else if (key === 's' && currentIdRef.current) toggleStar(currentIdRef.current)
      else if (key === 'e' && currentIdRef.current) setEditing(cardById.get(currentIdRef.current) ?? null)
      else if (key === 'escape') navigate(deckPath)
      else return
      // Stop Space/Enter from also clicking a focused button or scrolling.
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, deckPath, toggleStar])

  // Deliberately bare: just the heading and the card. Keyboard still works
  // (Space flip, 1/2 or ←/→ grade, Z undo, S star, E edit, Esc exit).
  const remaining = Math.max(0, state.order.length - state.index - 1)
  return (
    <div className="stage flex min-h-screen flex-col text-neutral-900">
      <header className="flex items-center gap-2 px-4 pt-4 sm:px-6">
        <CloseButton onClick={() => navigate(deckPath)} label="Exit study" />
        <h1 className="min-w-0 flex-1">
          <Dropdown label={<span className="truncate">{custom ? 'Custom session' : set.name}</span>} buttonClassName="quiet h-11 max-w-full gap-1.5 px-3 text-[17px] font-extrabold text-neutral-900!">
            {(close) => (
              <>
                <div className={menuLabelClass}>Switch deck</div>
                {decks.map((d) => (
                  <Link
                    key={d.id}
                    role="menuitem"
                    to={`/decks/${d.id}/study`}
                    onClick={() => {
                      close()
                      // Same URL won't remount, so leave a custom session explicitly.
                      if (isCurrent(d.id) && custom) studyWholeDeck()
                    }}
                    aria-current={isCurrent(d.id) && !custom ? 'page' : undefined}
                    className={menuItemClass}
                  >
                    {d.name}
                    <span className="text-xs text-neutral-600">{isCurrent(d.id) && !custom ? '✓' : `${d.cardCount} cards`}</span>
                  </Link>
                ))}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    close(true)
                    setCustomOpen(true)
                  }}
                  className={menuItemClass}
                >
                  {custom ? 'Edit custom session' : '+ Custom session'}
                  {custom && <span className="text-xs text-neutral-600">✓</span>}
                </button>
                <div className={menuLabelClass}>Review method</div>
                {studyMethods.map((m) => (
                  <Link
                    key={m.label}
                    role="menuitem"
                    to={m.path(set.path)}
                    onClick={() => close()}
                    aria-current={m.label === 'Flashcards' ? 'page' : undefined}
                    className={menuItemClass}
                  >
                    {m.label}
                    {m.label === 'Flashcards' && <span className="text-xs text-neutral-600">✓</span>}
                  </Link>
                ))}
              </>
            )}
          </Dropdown>
        </h1>
        {started && !done && (
          <>
            <span className="px-2 text-[15px] font-bold text-neutral-600 tabular-nums" aria-label={`${state.step > 1 ? `Round ${state.step}, card` : 'Card'} ${state.index + 1} of ${state.order.length}`}>
              {state.step > 1 && <span className="mr-2 font-extrabold text-neutral-900">Round {state.step}</span>}
              {state.index + 1} / {state.order.length}
            </span>
            <button type="button" onClick={undo} disabled={state.grades.length === 0} aria-label="Undo (Z)" title="Undo (Z)" className="quiet size-11 disabled:opacity-35">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 14L4 9l5-5" />
                <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
              </svg>
            </button>
          </>
        )}
        <SettingsCog onClick={() => setSettingsOpen(true)} />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        {deckIds.length === 0 ? (
          <EmptyDeck set={set} />
        ) : !started ? (
          <StartPanel
            title={set.name}
            cards={set.cards}
            onStart={startBasic}
            onMoreOptions={() => setCustomOpen(true)}
          />
        ) : current ? (
          <>
            <div className="relative w-full max-w-2xl" style={{ marginBottom: 4 * Math.min(6, remaining) }}>
              {/* The cards still to come, as a pile under this one. */}
              {remaining > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -rotate-[0.4deg] rounded-[18px] bg-(--n-stock-low)"
                  style={{ boxShadow: stackShadow(Math.min(6, remaining), 0, 'var(--n-stock-low)', 'var(--n-stock-edge)') }}
                />
              )}
              {/* Keyed per position so each new card mounts and plays its entrance. */}
              <FlipCard
                key={`${state.order.length}-${state.index}`}
                buttonRef={cardRef}
                card={current}
                front={front}
                animate={settings.animate}
                textSize={settings.textSize}
                flipped={state.flipped}
                onFlip={() => dispatch({ type: 'flip' })}
                starred={starred.has(current.id)}
                onToggleStar={() => toggleStar(current.id)}
              />
              {leaving && (
                <div
                  key={leaving.key}
                  aria-hidden="true"
                  onAnimationEnd={() => setLeaving(null)}
                  className={`${cardSurface(settings.textSize, 'back', leaving.text)} pointer-events-none absolute inset-0 z-10 overflow-hidden -rotate-[0.4deg] motion-reduce:hidden [.reduce-motion_&]:hidden ${
                    leaving.dir === 'right'
                      ? 'animate-[card-out-right_300ms_ease-in_forwards]'
                      : 'animate-[card-out-left_300ms_ease-in_forwards]'
                  }`}
                >
                  <div className={faceText.replace('overflow-y-auto', 'overflow-hidden')}>
                    <div className="max-w-full">
                      <CardText text={leaving.text} html={leaving.html} />
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-10 grid w-full max-w-[460px] grid-cols-2 gap-4">
              <button type="button" onClick={() => grade('missed')} disabled={!state.flipped} title="Missed (1)" className="key key-danger h-[60px] text-[17px]">
                <XIcon size={15} /> Missed
              </button>
              <button type="button" onClick={() => grade('got')} disabled={!state.flipped} title="Got it (2)" className="key key-primary h-[60px] text-[17px]">
                <span aria-hidden="true" className="text-lg">✓</span> Got it
              </button>
            </div>
          </>
        ) : (
          <Summary
            state={state}
            elapsed={elapsed}
            onViewMissed={() => setMissedOpen(true)}
            onNextRound={nextRound}
            onCustom={() => setCustomOpen(true)}
            onRestart={() => dispatch({ type: 'restart', ids: orderedIds(baseIds) })}
          />
        )}
      </main>

      <Modal open={missedOpen} onClose={() => setMissedOpen(false)} title="Still learning" width="max-w-md">
        <div className="max-h-96 overflow-y-auto px-5 pt-3 pb-4">
          <CardList
            columns=""
            cards={stillLearning(state).flatMap((id) => cardById.get(id) ?? [])}
          />
        </div>
        <footer className="flex justify-end px-5 pt-3 pb-5">
          <button
            type="button"
            onClick={() => {
              setMissedOpen(false)
              nextRound()
            }}
            className={`h-10 ${keycapPrimaryClass}`}
          >
            Round {state.step + 1}
          </button>
        </footer>
      </Modal>
      <CardDialog open={editing !== null} onClose={closeEditor} deckId={editing?.deckId ?? set.id} card={editing ?? undefined} />
      <FlashcardSettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} settings={settings} onChange={updateSettings} />
      <CustomSessionDialog open={customOpen} onClose={() => setCustomOpen(false)} onStart={startCustom} deckIds={set.deckIds} />
    </div>
  )
}

/** Card text sizes, largest first. */
const textLadder = [
  'text-5xl sm:text-6xl',
  'text-4xl sm:text-[52px]',
  'text-3xl sm:text-4xl',
  'text-2xl sm:text-[28px]',
  'text-xl sm:text-2xl',
  'text-lg sm:text-xl',
  'text-base sm:text-[17px]',
]
/** Where each side starts on the ladder, by Settings › Card text size (medium is the original size). Front, then back. */
const cardText: Record<TextSize, [number, number]> = {
  small: [2, 4],
  medium: [1, 3],
  large: [0, 2],
}
/** Longer text steps down the ladder so more of it fits: past ~100, ~250 and ~500 characters. */
function textClass(size: TextSize, side: 'front' | 'back', text: string): string {
  const steps = [100, 250, 500].filter((n) => text.length > n).length
  return textLadder[Math.min(textLadder.length - 1, cardText[size][side === 'front' ? 0 : 1] + steps)]
}

/** Look of a card face (also used for the copy that slides off when graded): thick white card stock. */
const cardSurface = (size: TextSize, side: 'front' | 'back', text: string) =>
  `stock rounded-[18px]! text-center leading-tight tracking-tight [overflow-wrap:anywhere] ${side === 'front' ? 'font-extrabold' : 'font-medium'} ${textClass(size, side, text)}`
/** The text area inside a face: centred, and scrolls (from the top) when it doesn't fit. */
const faceText = 'absolute inset-0 flex items-center-safe justify-center overflow-y-auto overscroll-contain p-10'

function FlipCard({
  buttonRef,
  card,
  front,
  animate,
  textSize,
  flipped,
  onFlip,
  starred,
  onToggleStar,
}: {
  buttonRef?: Ref<HTMLButtonElement>
  card: Card
  front: Front
  animate: boolean
  textSize: TextSize
  flipped: boolean
  onFlip: () => void
  starred: boolean
  onToggleStar: () => void
}) {
  // "Front: Definition" swaps which side is shown first.
  const c = front === 'definition' ? { front: card.back, frontHtml: card.backHtml, back: card.front, backHtml: card.frontHtml } : card
  // Each face carries its own star so it turns with the card. Buttons can't nest, so the flip
  // button is a full-size layer underneath; the faces let clicks through except on the star.
  const star = (showing: boolean) => (
    <StarButton starred={starred} onToggle={onToggleStar} inactive={!showing} className="pointer-events-auto absolute top-3 right-3" />
  )
  return (
    <div className="relative w-full -rotate-[0.4deg] perspective-[1200px] animate-[card-in_250ms_ease-out] motion-reduce:animate-none">
      <button
        ref={buttonRef}
        type="button"
        onClick={onFlip}
        aria-label={flipped ? `Answer: ${c.back}. Click to show the question.` : `Question: ${c.front}. Click to reveal the answer.`}
        className="absolute inset-0 rounded-[18px] outline-none focus-visible:shadow-[0_0_0_6px_var(--color-ink)]"
      />
      <div
        // Fixed size whatever the text: 3:2 from sm; on phones a set height (a min-height with 3:2 would widen it past the screen).
        className={`pointer-events-none grid h-[min(420px,55vh)] transform-3d sm:h-auto sm:aspect-[3/2] ${animate ? 'transition-transform duration-500 motion-reduce:transition-none' : ''} ${flipped ? 'rotate-y-180' : ''}`}
      >
        <Face side="front" text={c.front} html={c.frontHtml} size={textSize} showing={!flipped} onFlip={onFlip}>
          {star(!flipped)}
        </Face>
        <Face side="back" text={c.back} html={c.backHtml} size={textSize} showing={flipped} onFlip={onFlip}>
          {star(flipped)}
        </Face>
      </div>
    </div>
  )
}

/**
 * One side of the flip card. The card keeps its 3:2 shape whatever the text (so the grade keys
 * never move): long text gets smaller (textClass), and what still doesn't fit scrolls inside the
 * card with faded edges. While it scrolls, the text takes the pointer (wheel, touch) and a click
 * on it still flips.
 */
function Face({
  side,
  text,
  html,
  size,
  showing,
  onFlip,
  children,
}: {
  side: 'front' | 'back'
  text: string
  html?: string
  size: TextSize
  showing: boolean
  onFlip: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const over = useOverflows(ref)
  return (
    <div className={`relative col-start-1 row-start-1 min-h-0 backface-hidden ${side === 'back' ? 'rotate-y-180' : ''} ${cardSurface(size, side, text)}`}>
      <div ref={ref} onClick={over ? onFlip : undefined} className={`${faceText} ${over ? `fade-y ${showing ? 'pointer-events-auto cursor-pointer' : ''}` : ''}`}>
        <div className="max-w-full">
          <CardText text={text} html={html} />
        </div>
      </div>
      {children}
    </div>
  )
}

// The end of a round: how many of the session's cards are known, then the next round for the ones still
// learning. Once none are left, the session is done.
function Summary({
  state,
  elapsed,
  onViewMissed,
  onNextRound,
  onCustom,
  onRestart,
}: {
  state: SessionState
  elapsed: number
  onViewMissed: () => void
  onNextRound: () => void
  onCustom: () => void
  onRestart: () => void
}) {
  const learning = stillLearning(state).length
  const total = state.pool.length
  const known = total - learning
  const title = learning ? `Round ${state.step} done` : state.step > 1 ? `All known in ${state.step} rounds` : 'Done'
  return (
    <section aria-labelledby="summary-title" className="flex w-full max-w-lg animate-[card-in_250ms_ease-out] flex-col items-center gap-2 text-center motion-reduce:animate-none">
      <h2 id="summary-title" className="text-xl font-extrabold text-neutral-600">{title}</h2>
      <p className="text-[64px] leading-none font-extrabold tracking-tight tabular-nums" aria-label={`${known} of ${total} known`}>
        {known} / {total}
      </p>
      <p className="text-[15px] font-semibold text-neutral-600 tabular-nums">
        cards known{learning > 0 && <> · <span className="text-missed">{learning} still learning</span></>} · {formatTime(elapsed)}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        {learning > 0 && (
          <button type="button" onClick={onNextRound} className="key key-primary h-[52px] px-7 text-base">
            Round {state.step + 1}: {learning} {learning === 1 ? 'card' : 'cards'}
          </button>
        )}
        <button type="button" onClick={onRestart} className={`key h-[52px] px-7 text-base ${learning ? '' : 'key-primary'}`}>
          Study again
        </button>
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-1">
        {learning > 0 && (
          <button type="button" onClick={onViewMissed} className="quiet h-11 px-3 text-[15px] font-bold">
            See still learning
          </button>
        )}
        <button type="button" onClick={onCustom} className="quiet h-11 px-3 text-[15px] font-bold">
          Custom session
        </button>
      </div>
    </section>
  )
}

function EmptyDeck({ set }: { set: StudySet }) {
  return (
    <div className="flex max-w-md flex-col items-center gap-6 text-center">
      <p className="text-xl font-bold">This {set.kind} has no cards yet.</p>
      <Link to={set.path} className="key key-primary h-12 px-6 text-base">
        {set.kind === 'deck' ? 'Add cards' : 'Back to folder'}
      </Link>
    </div>
  )
}
