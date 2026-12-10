import { useState } from 'react'
import { formatDuration, keyOf, type StudyLog } from '../study/studyTime'
import { keycapSurfaceClass } from './Dropdown'
import Segmented from './Segmented'

// Time studied as columns: a week (Mon–Sun), a month (by day) or a year (by month).
// ‹ › step between periods; the current day/month is darkest. See DESIGN.md › Stats page.

export type View = 'week' | 'month' | 'year'
export type Column = { key: string; axis: string; name: string; seconds: number; current: boolean; future: boolean }

export const iconKey = `${keycapSurfaceClass} inline-flex size-8 items-center justify-center px-0! active:translate-y-px active:border-b! disabled:pointer-events-none disabled:opacity-35`

export function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
      <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}

const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(undefined, o)

/** Columns and title for the period `offset` steps back from the current one. */
export function period(view: View, offset: number, log: StudyLog): { title: string; columns: Column[] } {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayKey = keyOf(today)

  if (view === 'year') {
    const year = today.getFullYear() - offset
    const columns = Array.from({ length: 12 }, (_, m) => {
      const prefix = `${year}-${String(m + 1).padStart(2, '0')}`
      const first = new Date(year, m, 1)
      return {
        key: prefix,
        axis: fmt(first, { month: 'narrow' }),
        name: fmt(first, { month: 'long', year: 'numeric' }),
        seconds: Object.entries(log).reduce((a, [k, s]) => (k.startsWith(prefix) ? a + s : a), 0),
        current: todayKey.startsWith(prefix),
        future: first > today,
      }
    })
    return { title: String(year), columns }
  }

  // Days: a Monday-start week, or a calendar month.
  let start: Date
  let length: number
  if (view === 'week') {
    start = new Date(today)
    start.setDate(today.getDate() - ((today.getDay() + 6) % 7) - offset * 7)
    length = 7
  } else {
    start = new Date(today.getFullYear(), today.getMonth() - offset, 1)
    length = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()
  }
  const columns = Array.from({ length }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    const key = keyOf(d)
    const day = d.getDate()
    return {
      key,
      // Month: label the 1st and every 7th day after it, so 30 columns stay readable.
      axis: view === 'week' ? fmt(d, { weekday: 'short' }) : (day - 1) % 7 === 0 ? String(day) : '',
      name: fmt(d, { weekday: 'long', month: 'short', day: 'numeric' }),
      seconds: log[key] ?? 0,
      current: key === todayKey,
      future: d > today,
    }
  })
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + length - 1)
  const title =
    view === 'month'
      ? fmt(start, { month: 'long', year: 'numeric' })
      : start.getMonth() === end.getMonth()
        ? `${fmt(start, { month: 'short', day: 'numeric' })} – ${end.getDate()}`
        : `${fmt(start, { month: 'short', day: 'numeric' })} – ${fmt(end, { month: 'short', day: 'numeric' })}`
  return { title, columns }
}

/** Could the period before these columns hold logged time? */
export function hasEarlier(columns: Column[], log: StudyLog): boolean {
  const earliest = Object.keys(log).sort()[0] ?? keyOf(new Date())
  return columns[0].key > earliest.slice(0, columns[0].key.length)
}

export default function TimeChart({ log }: { log: StudyLog }) {
  const [view, setView] = useState<View>('week')
  const [offset, setOffset] = useState(0)
  const { title, columns } = period(view, offset, log)
  const total = columns.reduce((a, c) => a + c.seconds, 0)
  const max = Math.max(1, ...columns.map((c) => c.seconds))
  // Can step back while the previous period could hold logged time.
  const canGoBack = hasEarlier(columns, log)
  const showValues = view !== 'month'

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Segmented
          label="Range"
          value={view}
          options={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year' },
          ]}
          onChange={(v) => {
            setView(v)
            setOffset(0)
          }}
        />
        <div className="flex flex-1 items-center gap-2">
          <button type="button" aria-label={`Previous ${view}`} disabled={!canGoBack} onClick={() => setOffset((o) => o + 1)} className={iconKey}>
            <Chevron dir="left" />
          </button>
          <span aria-live="polite" className="min-w-32 text-center text-sm font-semibold">
            {title}
          </span>
          <button type="button" aria-label={`Next ${view}`} disabled={offset === 0} onClick={() => setOffset((o) => o - 1)} className={iconKey}>
            <Chevron dir="right" />
          </button>
        </div>
        <span className="text-2xl font-semibold tabular-nums">{formatDuration(total)}</span>
      </div>

      <ol aria-label={`Time studied, ${title}`} className={`flex ${view === 'month' ? 'gap-px sm:gap-1' : 'gap-2 sm:gap-4'}`}>
        {columns.map((c) => (
          <li key={c.key} title={`${c.name}: ${formatDuration(c.seconds)}`} aria-label={`${c.name}: ${formatDuration(c.seconds)}`} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span aria-hidden="true" className="flex h-40 w-full flex-col items-center justify-end gap-1.5 border-b border-neutral-300">
              {showValues && c.seconds > 0 && <span className="text-xs font-semibold tabular-nums">{formatDuration(c.seconds)}</span>}
              <span className={`w-full max-w-12 ${c.current ? 'bg-neutral-800' : 'bg-neutral-400'}`} style={{ height: `${(c.seconds / max) * 80}%` }} />
            </span>
            <span aria-hidden="true" className={`h-4 text-xs whitespace-nowrap ${c.current ? 'font-semibold text-neutral-900' : c.future ? 'text-neutral-400' : 'text-neutral-600'}`}>
              {c.axis}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
