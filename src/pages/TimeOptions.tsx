import { Link } from 'react-router-dom'
import { timeStudiedOptions } from '../components/TimeStudiedOptions'
import { useStudyLog } from '../study/studyTime'

// Temporary page comparing the Stats › Time studied designs side by side, live on the same log.
// To mix them with other sections in place, use the dev Variants panel on /stats instead.

const notes: Record<keyof typeof timeStudiedOptions, string> = {
  'Chart (previous)': 'Today / This week / All time strip, then Week/Month/Year + ‹ › + total in one toolbar.',
  'A · Big number': 'Period name + large total on top, gridlines with time labels, ‹ › under the chart. No strip.',
  'B · Tabs': 'Week / Month / Year as tabs across the top. “This week”, “Last week” in the pager. Gridlines.',
  'C · Calendar': 'In use. One square per day, as many weeks as fit, darker = longer. Nothing to switch.',
  'D · Day list': 'Week only. One row per day with a bar and the exact time.',
}

export default function TimeOptions() {
  const log = useStudyLog()
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Time studied: options</h1>
        <Link to="/stats" className="text-sm text-neutral-700 underline underline-offset-2">Back to Stats</Link>
      </header>
      {Object.entries(timeStudiedOptions).map(([name, Body]) => (
        <section key={name} className="flex flex-col gap-3">
          <div>
            <h2 className="text-xl font-semibold">{name}</h2>
            <p className="text-sm text-neutral-600">{notes[name as keyof typeof notes]}</p>
          </div>
          <Body log={log} />
        </section>
      ))}
    </main>
  )
}
