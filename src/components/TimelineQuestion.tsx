import type { RefObject } from 'react'
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { CSS } from '@dnd-kit/utilities'
import CardText from './CardText'
import { XIcon } from './XIcon'
import { parseDate, type CardDate } from '../data/dates'
import type { Card } from '../data/sample'
import { shuffled } from '../study/session'

// Timeline questions (APUSH) in a practice test: drag dated cards into chronological order.
// Test only: never changes a card's Known status. See DESIGN.md › Practice test › Timeline question.

export type TimelineEvent = { card: Card; date: CardDate }
export type Spread = 'mixed' | 'close'

/** Fewest dated cards (with different dates) for a timeline question. */
export const MIN_EVENTS = 4
/** Events per timeline question (fewer when the deck has fewer dates). */
export const EVENTS_PER_QUESTION = 5

/** One per date, oldest first: two events on the same date can't be put in order. */
export function datedEvents(cards: Card[]): TimelineEvent[] {
  const byKey = new Map<number, TimelineEvent[]>()
  for (const card of cards) {
    const date = parseDate(card.date)
    if (date) byKey.set(date.key, [...(byKey.get(date.key) ?? []), { card, date }])
  }
  return [...byKey.values()].map((g) => g[Math.floor(Math.random() * g.length)]).sort((a, b) => a.date.key - b.date.key)
}

const isSorted = (es: TimelineEvent[]) => es.every((e, i) => i === 0 || es[i - 1].date.key < e.date.key)

/**
 * Events for one question, shuffled and never already in order. Mixed: any dates; Close: neighbours
 * on the timeline (harder). Prefers cards not in `used` (earlier questions), then reuses.
 */
export function pickEvents(cards: Card[], size: number, spread: Spread, used = new Set<string>()): TimelineEvent[] {
  const all = datedEvents(cards)
  const fresh = all.filter((e) => !used.has(e.card.id))
  const pool = fresh.length >= size ? fresh : all
  let picked: TimelineEvent[]
  if (spread === 'close') {
    const start = Math.floor(Math.random() * (pool.length - size + 1))
    picked = pool.slice(start, start + size)
  } else picked = shuffled(pool).slice(0, size)
  let order = shuffled(picked)
  while (order.length > 1 && isSorted(order)) order = shuffled(picked)
  return order
}

/**
 * Cards placed right: the largest set already in chronological order relative to each other
 * (so one early mistake doesn't mark everything after it wrong). The question counts as correct
 * only when all of them are.
 */
export function inOrder(es: TimelineEvent[]): Set<string> {
  const len = es.map(() => 1)
  const prev = es.map(() => -1)
  for (let i = 0; i < es.length; i++)
    for (let j = 0; j < i; j++)
      if (es[j].date.key < es[i].date.key && len[j] + 1 > len[i]) {
        len[i] = len[j] + 1
        prev[i] = j
      }
  const right = new Set<string>()
  for (let i = len.indexOf(Math.max(...len)); i >= 0; i = prev[i]) right.add(es[i].card.id)
  return right
}

/**
 * The events on a vertical axis, earliest at the top. Draggable unless `result` is given
 * (after submitting), when each shows its date and a green/terracotta mark.
 */
export function TimelineList({
  events,
  onChange,
  result,
  draggingRef,
  centered = true,
}: {
  events: TimelineEvent[]
  onChange: (events: TimelineEvent[]) => void
  /** Ids placed right; marks the list and locks it. */
  result?: Set<string>
  /** True while a card is picked up, so page shortcuts can stand aside. */
  draggingRef?: RefObject<boolean>
  /** Keep the cards on the page's centre line (an empty gutter on the right mirrors the dates). Off in narrow dialogs. */
  centered?: boolean
}) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    // A short hold on touch screens, so a swipe over the cards still scrolls the page.
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const setDragging = (on: boolean) => {
    if (draggingRef) draggingRef.current = on
  }
  function onDragEnd({ active, over }: DragEndEvent) {
    setDragging(false)
    if (!over || active.id === over.id) return
    const from = events.findIndex((e) => e.card.id === active.id)
    const to = events.findIndex((e) => e.card.id === over.id)
    onChange(arrayMove(events, from, to))
  }
  const nameOf = (id: UniqueIdentifier) => events.find((e) => e.card.id === id)?.card.front ?? ''
  const posOf = (id: UniqueIdentifier) => events.findIndex((e) => e.card.id === id) + 1
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}, position ${posOf(active.id)} of ${events.length}.`,
    onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} is at position ${posOf(over.id)} of ${events.length}.` : ''),
    onDragEnd: ({ active, over }) => (over ? `${nameOf(active.id)} dropped at position ${posOf(over.id)} of ${events.length}.` : `${nameOf(active.id)} dropped.`),
    onDragCancel: ({ active }) => `Move cancelled. ${nameOf(active.id)} is back at position ${posOf(active.id)}.`,
  }

  return (
    <div className="relative w-full">
      {/* The time axis: a line down the left, earlier at the top. */}
      <div aria-hidden="true" className="absolute top-2 bottom-2 left-[47px] w-0.5 rounded-full bg-neutral-300 sm:left-[92px]" />
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragStart={() => setDragging(true)}
        onDragCancel={() => setDragging(false)}
        onDragEnd={onDragEnd}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable: 'To move an event, press Space or Enter, move it with the up and down arrow keys, then press Space or Enter to drop it. Escape cancels.',
          },
        }}
      >
        <SortableContext items={events.map((e) => e.card.id)} strategy={verticalListSortingStrategy}>
          <ol aria-label="Events, earliest first" className="relative flex flex-col gap-4">
            {events.map((e) => (
              <EventRow key={e.card.id} event={e} result={result ? result.has(e.card.id) : undefined} centered={centered} />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
    </div>
  )
}

function GripIcon() {
  return (
    <svg aria-hidden="true" width="14" height="20" viewBox="0 0 14 20" fill="currentColor">
      {[3, 10, 17].map((y) => [4, 10].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />))}
    </svg>
  )
}

/**
 * One event: [date (once marked) · pin on the line] · the card · [empty, mirroring the left so the card is centred].
 * Gutters: 64px on phones (no mirror), 112px from sm. The axis line sits under the pin (left-[47px] / sm:left-[92px]).
 */
function EventRow({ event, result, centered }: { event: TimelineEvent; result?: boolean; centered: boolean }) {
  const { card, date } = event
  const locked = result !== undefined
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id, disabled: locked })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`relative grid grid-cols-[64px_minmax(0,1fr)] items-center ${centered ? 'sm:grid-cols-[112px_minmax(0,1fr)_112px]' : 'sm:grid-cols-[112px_minmax(0,1fr)]'} ${isDragging ? 'z-10' : ''}`}
    >
      <span className="flex min-w-0 items-center justify-end gap-2 pr-2.5 sm:gap-2.5 sm:pr-3">
        <span className={`min-w-0 text-right text-[13px] leading-tight font-extrabold tabular-nums sm:text-[15px] ${result === false ? 'text-missed' : ''}`}>{locked ? date.label : ''}</span>
        <span
          aria-hidden="true"
          className={`size-3 flex-none rounded-full border-2 sm:size-3.5 ${
            result === undefined ? 'border-neutral-400 bg-white' : result ? 'border-got bg-got' : 'border-missed bg-missed'
          }`}
        />
      </span>
      <div
        data-event
        {...attributes}
        {...listeners}
        aria-roledescription="movable event"
        aria-label={locked ? `${card.front}, ${date.label}${result ? ', in order' : ', out of place'}` : card.front}
        className={`stock flex min-h-16 items-center gap-3 px-5 py-3.5 text-left outline-none select-none ${
          locked ? '' : 'cursor-grab touch-manipulation focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ink active:cursor-grabbing'
        } ${isDragging ? '-rotate-[0.6deg] scale-[1.02] shadow-[0_18px_34px_rgb(60_40_15/0.28)]!' : ''} transition-[scale,rotate] duration-150 motion-reduce:transition-none`}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="text-[17px] leading-snug font-bold [overflow-wrap:anywhere]">
            <CardText text={card.front} html={card.frontHtml} />
          </div>
          {locked && (
            <div className="line-clamp-2 text-sm text-neutral-600">
              <CardText text={card.back} html={card.backHtml} />
            </div>
          )}
        </div>
        <span className={`flex-none ${result === undefined ? 'text-neutral-400' : result ? 'text-got' : 'text-missed'}`}>
          {result === undefined ? <GripIcon /> : result ? <span aria-hidden="true" className="text-lg font-extrabold">✓</span> : <XIcon size={14} />}
        </span>
      </div>
    </li>
  )
}
