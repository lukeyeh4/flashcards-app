import type { ReactNode } from 'react'
import { keycapPrimaryClass } from './Dropdown'
import { CloseButton } from './XIcon'

// Frame for "before you start" screens (flashcards, practice test). See DESIGN.md › Start panel.
// Title (+ close X unless the page has one); option rows; footer with an optional left action, a count, and Start.

export const setupRow = 'row flex min-h-12 items-center justify-between gap-4 border-b border-neutral-200 px-5 py-2 text-sm last:border-b-0'

export default function SetupPanel({
  title,
  onExit,
  count,
  onStart,
  footerLeft,
  children,
}: {
  title: string
  /** Show a close X (top right) that leaves the screen; omit when the page header already has one. */
  onExit?: () => void
  /** e.g. "6 cards"; Start is disabled when the number is 0. */
  count: { n: number; noun: string }
  onStart: () => void
  footerLeft?: ReactNode
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby="setup-title"
      className="w-full max-w-lg animate-[card-in_250ms_ease-out] border border-neutral-300 bg-white motion-reduce:animate-none"
    >
      <header className="flex items-center justify-between border-b border-neutral-300 px-5 py-3">
        <h2 id="setup-title" className="font-semibold">{title}</h2>
        {onExit && <CloseButton onClick={onExit} label="Exit" />}
      </header>
      <div>{children}</div>
      <footer className="flex items-center gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
        {footerLeft}
        <span className="flex-1 text-right text-sm text-neutral-600 tabular-nums" aria-live="polite">
          {count.n} {count.n === 1 ? count.noun : `${count.noun}s`}
        </span>
        <button type="button" autoFocus onClick={onStart} disabled={count.n === 0} className={`h-8 ${keycapPrimaryClass}`}>
          Start
        </button>
      </footer>
    </section>
  )
}
