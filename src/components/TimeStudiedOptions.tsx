import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { decks, folderById } from '../data/sample'
import { useTestResults } from '../study/testResults'
import Segmented from './Segmented'
import TimeChart, { Chevron, hasEarlier, iconKey, period, type Column, type View } from './TimeChart'
import { dayKey, formatDuration, keyOf, useDayDetail, type StudyLog } from '../study/studyTime'
import { CloseButton } from './XIcon'

// Stats › Time studied designs. `OptionC` (calendar) is in use; the rest are candidates, switchable in dev via <Variant>
// (src/dev/variants.tsx) and compared side by side at /design/time.

const eyebrow = 'text-xs font-semibold uppercase tracking-wide text-neutral-600'
const box = 'border border-neutral-300 bg-white'

/** "This week" / "Last week", else the period's own title. */
function relativeTitle(view: View, offset: number, title: string) {
  if (offset === 0) return `This ${view}`
  if (offset === 1) return `Last ${view}`
  return title
}

/** Period paging state shared by the options. */
function usePeriod(log: StudyLog, initial: View = 'week') {
  const [view, setViewRaw] = useState<View>(initial)
  const [offset, setOffset] = useState(0)
  const { title, columns } = period(view, offset, log)
  return {
    view,
    offset,
    title,
    columns,
    total: columns.reduce((a, c) => a + c.seconds, 0),
    setView: (v: View) => {
      setViewRaw(v)
      setOffset(0)
    },
    back: hasEarlier(columns, log) ? () => setOffset((o) => o + 1) : undefined,
    forward: offset > 0 ? () => setOffset((o) => o - 1) : undefined,
  }
}

function Pager({ label, back, forward, children }: { label: string; back?: () => void; forward?: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label={`Previous ${label}`} disabled={!back} onClick={back} className={iconKey}>
        <Chevron dir="left" />
      </button>
      <span aria-live="polite" className="min-w-32 text-center text-sm font-semibold">
        {children}
      </span>
      <button type="button" aria-label={`Next ${label}`} disabled={!forward} onClick={forward} className={iconKey}>
        <Chevron dir="right" />
      </button>
    </div>
  )
}

/** Round step for gridlines: at most ~4 lines up to `max` seconds. */
function gridStep(max: number) {
  const steps = [15, 30, 60, 120, 300, 600, 1200, 3000].map((m) => m * 60)
  return steps.find((s) => max / s <= 4) ?? steps[steps.length - 1]
}

/** Columns with horizontal gridlines and y labels, so heights read as time. */
function AxisChart({ columns, values }: { columns: Column[]; values: boolean }) {
  const rawMax = Math.max(...columns.map((c) => c.seconds), 15 * 60)
  const step = gridStep(rawMax)
  const top = Math.ceil(rawMax / step) * step
  const lines = Array.from({ length: top / step + 1 }, (_, i) => i * step)
  const dense = columns.length > 12
  return (
    <div className="flex gap-2 pt-3">
      <div className="relative h-44 w-9 flex-none text-right text-[11px] text-neutral-500 tabular-nums">
        {lines.map((s) => (
          <span key={s} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(s / top) * 100}%` }}>
            {formatDuration(s)}
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="relative h-44">
          {lines.map((s) => (
            <span key={s} className={`absolute inset-x-0 border-t ${s ? 'border-dashed border-neutral-200' : 'border-neutral-300'}`} style={{ bottom: `${(s / top) * 100}%` }} />
          ))}
          <ol className={`relative flex h-full items-end ${dense ? 'gap-px sm:gap-1' : 'gap-2 sm:gap-4'}`}>
            {columns.map((c) => (
              <li key={c.key} title={`${c.name}: ${formatDuration(c.seconds)}`} aria-label={`${c.name}: ${formatDuration(c.seconds)}`} className="relative flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                {values && c.seconds > 0 && <span className="mb-1 text-xs font-semibold tabular-nums">{formatDuration(c.seconds)}</span>}
                <span className={`w-full max-w-12 ${c.current ? 'bg-neutral-800' : 'bg-neutral-400'}`} style={{ height: `${(c.seconds / top) * 100}%` }} />
              </li>
            ))}
          </ol>
        </div>
        <div className={`flex ${dense ? 'gap-px sm:gap-1' : 'gap-2 sm:gap-4'}`} aria-hidden="true">
          {columns.map((c) => (
            <span key={c.key} className={`h-4 min-w-0 flex-1 text-center text-xs whitespace-nowrap ${c.current ? 'font-semibold text-neutral-900' : c.future ? 'text-neutral-400' : 'text-neutral-600'}`}>
              {c.axis}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/** A · Title-first: big period total, plain-language period name, y-axis gridlines. Range in a corner. */
export function OptionA({ log }: { log: StudyLog }) {
  const p = usePeriod(log)
  return (
    <div className={`${box} flex flex-col gap-5 p-5`}>
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex flex-1 flex-col gap-1">
          <span className={eyebrow}>{relativeTitle(p.view, p.offset, p.title)}</span>
          <span className="text-4xl font-semibold tabular-nums">{formatDuration(p.total)}</span>
        </div>
        <Segmented
          label="Range"
          value={p.view}
          options={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year' },
          ]}
          onChange={p.setView}
        />
      </div>
      <AxisChart columns={p.columns} values={false} />
      <div className="flex justify-center">
        <Pager label={p.view} back={p.back} forward={p.forward}>
          {p.title}
        </Pager>
      </div>
    </div>
  )
}

/** B · Tabs: Week / Month / Year as tabs across the box; total + pager on one line; gridlines. */
export function OptionB({ log }: { log: StudyLog }) {
  const p = usePeriod(log)
  return (
    <div className={box}>
      <div role="tablist" aria-label="Range" className="flex border-b border-neutral-300">
        {(['week', 'month', 'year'] as const).map((v) => (
          <button
            key={v}
            role="tab"
            type="button"
            aria-selected={p.view === v}
            onClick={() => p.setView(v)}
            className={`h-11 flex-1 border-b-2 text-sm capitalize ${p.view === v ? 'border-neutral-800 font-semibold' : 'border-transparent text-neutral-600 hover:bg-neutral-50'}`}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Pager label={p.view} back={p.back} forward={p.forward}>
            {relativeTitle(p.view, p.offset, p.title)}
          </Pager>
          <span className="text-2xl font-semibold tabular-nums">{formatDuration(p.total)}</span>
        </div>
        <AxisChart columns={p.columns} values={p.view !== 'month'} />
      </div>
    </div>
  )
}

/** Today / This week (Monday start) / All time, as a joined strip. */
function TotalsStrip({ log }: { log: StudyLog }) {
  const weekDays = (new Date().getDay() + 6) % 7
  const time = [
    ['Today', log[dayKey()] ?? 0],
    ['This week', Array.from({ length: weekDays + 1 }, (_, i) => log[dayKey(i)] ?? 0).reduce((a, s) => a + s, 0)],
    ['All time', Object.values(log).reduce((a, s) => a + s, 0)],
  ] as const
  return (
    <dl className="grid grid-cols-3 border-b border-neutral-300">
      {time.map(([label, s], i) => (
        <div key={label} className={`border-neutral-300 px-4 py-3 ${i ? 'border-l' : ''}`}>
          <dt className={eyebrow}>{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{formatDuration(s)}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Study-time shades, lightest (none) to darkest (1h+). */
const calendarLevels = [
  { max: 0, fill: 'bg-neutral-100' },
  { max: 15 * 60, fill: 'bg-neutral-300' },
  { max: 30 * 60, fill: 'bg-neutral-400' },
  { max: 60 * 60, fill: 'bg-neutral-600' },
  { max: Infinity, fill: 'bg-neutral-900' },
]
const shade = (s: number) => calendarLevels.find((l) => s <= l.max)!.fill

const CELL = 22 // px; squares stay this size, the number of weeks fits the width
const GAP = 4
const DAY_LABELS = 32

/** Weeks that fit in the element's width (at least 8, at most a year). */
function useFitWeeks() {
  const [weeks, setWeeks] = useState(26)
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setWeeks(Math.max(8, Math.min(53, Math.floor((el.clientWidth - DAY_LABELS + GAP) / (CELL + GAP)))))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return { ref, weeks }
}

/** C · Calendar: one square per day, Monday rows down, weeks across; darker = longer. Fills the box width.
 *  Click a day (or arrow keys + Enter) for its details below the grid. */
export function OptionC({ log }: { log: StudyLog }) {
  const { ref, weeks } = useFitWeeks()
  const [selected, setSelected] = useState<string | undefined>()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayKey = keyOf(today)
  const start = new Date(today)
  start.setDate(today.getDate() - ((today.getDay() + 6) % 7) - (weeks - 1) * 7)
  const cols = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d)
      const key = keyOf(day)
      return { day, key, seconds: log[key] ?? 0, future: day > today }
    }),
  )
  const grid = { gridTemplateColumns: `${DAY_LABELS - GAP}px repeat(${weeks}, minmax(0, 1fr))`, gap: GAP }
  const label = 'text-[11px] leading-none text-neutral-500'
  const longDate = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
  /** Only one day is tabbable: the selected one, else today. */
  const tabDay = selected ?? todayKey

  /** Arrow keys move between days: ↑↓ one day, ←→ one week. */
  function onKeyDown(e: React.KeyboardEvent) {
    const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key]
    const from = (e.target as HTMLElement).dataset.day
    if (!step || !from) return
    e.preventDefault()
    const [y, m, d] = from.split('-').map(Number)
    const next = ref.current?.querySelector<HTMLButtonElement>(`[data-day="${keyOf(new Date(y, m - 1, d + step))}"]`)
    next?.focus()
  }

  return (
    <div className={box}>
      <TotalsStrip log={log} />
      <div ref={ref} className="flex flex-col gap-3 px-4 pt-4 pb-3">
        <div role="group" aria-label={`Study calendar, last ${weeks} weeks`} className="grid" style={grid} onKeyDown={onKeyDown}>
          {/* Month names over the week holding each month's 1st. */}
          <span />
          {cols.map((col, w) => {
            const first = col.find((c) => c.day.getDate() === 1)?.day
            return (
              <span key={w} aria-hidden="true" className={`h-4 overflow-visible whitespace-nowrap ${label}`}>
                {first ? first.toLocaleDateString(undefined, { month: 'short' }) : ''}
              </span>
            )
          })}
          {Array.from({ length: 7 }, (_, d) => (
            <Fragment key={d}>
              <span aria-hidden="true" className={`flex items-center ${label}`}>
                {d % 2 === 0 && d < 6 ? cols[0][d].day.toLocaleDateString(undefined, { weekday: 'short' }) : ''}
              </span>
              {cols.map((col) => {
                const c = col[d]
                if (c.future) return <span key={c.key} className="aspect-square" />
                const isSelected = c.key === selected
                const ring = isSelected
                  ? 'outline-2 outline-offset-1 outline-neutral-900'
                  : c.key === todayKey
                    ? 'outline-2 outline-offset-1 outline-neutral-400'
                    : 'hover:outline-2 hover:outline-offset-1 hover:outline-neutral-500'
                return (
                  <button
                    key={c.key}
                    type="button"
                    data-day={c.key}
                    tabIndex={c.key === tabDay ? 0 : -1}
                    aria-pressed={isSelected}
                    aria-label={`${longDate(c.day)}: ${formatDuration(c.seconds)}`}
                    title={`${longDate(c.day)}: ${formatDuration(c.seconds)}`}
                    onClick={() => setSelected(isSelected ? undefined : c.key)}
                    className={`aspect-square cursor-pointer ${shade(c.seconds)} ${ring} focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900`}
                  />
                )
              })}
            </Fragment>
          ))}
        </div>
        <div aria-hidden="true" className={`flex items-center justify-end gap-1 ${label}`}>
          <span className="mr-1">0m</span>
          {calendarLevels.map((l) => (
            <span key={l.fill} className={`size-3 ${l.fill}`} />
          ))}
          <span className="ml-1">1h+</span>
        </div>
      </div>
      {selected && <DayDetails dayKey={selected} seconds={log[selected] ?? 0} onClose={() => setSelected(undefined)} />}
    </div>
  )
}

/** Name and page of a deck or folder id (from the study log or a test result). */
function setInfo(id: string): { name: string; to?: string } {
  const folder = folderById(id)
  if (folder) return { name: folder.name, to: `/decks/folder/${id}` }
  const deck = decks.find((d) => d.id === id)
  return deck ? { name: deck.name, to: `/decks/${id}` } : { name: 'Deleted deck' }
}

const detailLabel = 'border-b border-neutral-200 bg-neutral-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600'

/** One day: total, cards graded, time per deck, tests taken. */
function DayDetails({ dayKey: key, seconds, onClose }: { dayKey: string; seconds: number; onClose: () => void }) {
  const detail = useDayDetail(key)
  const { results } = useTestResults()
  const tests = results.filter((r) => keyOf(new Date(r.at)) === key)
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
  const sets = Object.entries(detail.sets).sort((a, b) => b[1] - a[1])
  const cards = detail.got + detail.missed

  return (
    <section aria-label={date} className="border-t border-neutral-300">
      <header className="flex items-center gap-3 border-b border-neutral-300 py-2 pr-2 pl-4">
        <h3 className="flex-1 font-semibold">{date}</h3>
        <span className="text-2xl font-semibold tabular-nums">{formatDuration(seconds)}</span>
        <CloseButton onClick={onClose} label="Close day" />
      </header>

      {seconds === 0 && tests.length === 0 ? (
        <p className="px-4 py-4 text-sm text-neutral-600">No study this day.</p>
      ) : (
        <>
          {cards > 0 && (
            <dl className="grid grid-cols-3 border-b border-neutral-300">
              {(
                [
                  ['Cards', cards],
                  ['Got it', detail.got],
                  ['Missed', detail.missed],
                ] as const
              ).map(([label, n], i) => (
                <div key={label} className={`border-neutral-300 px-4 py-3 ${i ? 'border-l' : ''}`}>
                  <dt className={eyebrow}>{label}</dt>
                  <dd className="mt-1 text-2xl font-semibold tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
          )}

          {sets.length > 0 && (
            <>
              <h4 className={detailLabel}>Decks</h4>
              <ul>
                {sets.map(([id, s]) => {
                  const info = setInfo(id)
                  return (
                    <li key={id} className={`grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b border-neutral-200 px-4 py-3 ${tests.length ? '' : 'last:border-b-0'} sm:grid-cols-[minmax(0,14rem)_1fr_4rem]`}>
                      {info.to ? (
                        <Link to={info.to} className="truncate font-medium underline-offset-2 hover:underline">
                          {info.name}
                        </Link>
                      ) : (
                        <span className="truncate font-medium text-neutral-600">{info.name}</span>
                      )}
                      <span className="order-last col-span-2 h-2 bg-neutral-200 sm:order-none sm:col-span-1">
                        <span className="block h-full bg-neutral-800" style={{ width: `${(s / Math.max(1, seconds)) * 100}%` }} />
                      </span>
                      <span className="text-right font-semibold tabular-nums">{formatDuration(s)}</span>
                    </li>
                  )
                })}
              </ul>
            </>
          )}

          {tests.length > 0 && (
            <>
              <h4 className={detailLabel}>Tests</h4>
              <ul>
                {tests.map((t) => (
                  <li key={t.at} className="flex items-center gap-4 border-b border-neutral-200 px-4 py-3 last:border-b-0">
                    <span className="min-w-0 flex-1 truncate font-medium">{setInfo(t.deckId).name}</span>
                    <span className="font-semibold tabular-nums">
                      {t.score} / {t.total}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  )
}

/** D · Week list: one row per day, horizontal bar + time. Week paging only. */
export function OptionD({ log }: { log: StudyLog }) {
  const p = usePeriod(log)
  const max = Math.max(1, ...p.columns.map((c) => c.seconds))
  return (
    <div className={box}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-300 px-4 py-3">
        <Pager label="week" back={p.back} forward={p.forward}>
          {relativeTitle('week', p.offset, p.title)}
        </Pager>
        <span className="text-2xl font-semibold tabular-nums">{formatDuration(p.total)}</span>
      </div>
      <ol>
        {p.columns.map((c) => (
          <li key={c.key} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-3 border-b border-neutral-200 px-4 py-2.5 last:border-b-0">
            <span className={`text-sm ${c.current ? 'font-semibold' : c.future ? 'text-neutral-400' : 'text-neutral-700'}`}>{c.axis}</span>
            <span className="h-3 bg-neutral-100">
              <span className={`block h-full ${c.current ? 'bg-neutral-800' : 'bg-neutral-400'}`} style={{ width: `${(c.seconds / max) * 100}%` }} />
            </span>
            <span className={`text-right text-sm tabular-nums ${c.seconds ? 'font-semibold' : 'text-neutral-400'}`}>{c.future ? '' : formatDuration(c.seconds)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Previous design: Today / This week / All time strip over the Week/Month/Year chart. */
export function TimeCurrent({ log }: { log: StudyLog }) {
  return (
    <div className={box}>
      <TotalsStrip log={log} />
      <TimeChart log={log} />
    </div>
  )
}

/** Every Time studied design, in order; the first is the default. */
export const timeStudiedOptions = {
  'C · Calendar': OptionC,
  'Chart (previous)': TimeCurrent,
  'A · Big number': OptionA,
  'B · Tabs': OptionB,
  'D · Day list': OptionD,
}
