import type { ReactNode } from 'react'
import { CloseButton } from './XIcon'

// Frame for "before you start" screens (flashcards, practice test). See DESIGN.md › Start panel.
// Title (+ close X unless the page has one); option rows; footer with an optional left action, a count, and Start.

export const setupRow = 'flex min-h-12 items-center justify-between gap-4 px-6 py-1.5 text-[15px] font-semibold'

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
      className="paper w-full max-w-lg animate-[card-in_250ms_ease-out] motion-reduce:animate-none"
    >
      <header className="flex items-center justify-between px-6 pt-6 pb-3">
        <h2 id="setup-title" className="text-[26px] leading-tight font-extrabold tracking-tight">{title}</h2>
        {onExit && <CloseButton onClick={onExit} label="Exit" />}
      </header>
      <div>{children}</div>
      <footer className="flex items-center gap-3 px-6 pt-5 pb-6">
        {footerLeft}
        <span className="flex-1 text-right text-[15px] font-semibold text-neutral-600 tabular-nums" aria-live="polite">
          {count.n} {count.n === 1 ? count.noun : `${count.noun}s`}
        </span>
        <button type="button" autoFocus onClick={onStart} disabled={count.n === 0} className="key key-primary h-12 px-8 text-base">
          Start
        </button>
      </footer>
    </section>
  )
}
