import { useEffect, useRef } from 'react'
import { keycapClass } from './Dropdown'
import { decks, tags } from '../data/sample'

// Wireframe: controls render but don't build a session yet.

const include = ['All cards', 'Missed last session', 'Not yet known', 'Flagged']

const sectionLabel = 'text-xs font-semibold uppercase tracking-wide text-neutral-600'
const field = 'h-8 border border-neutral-300 bg-white px-2 text-sm'

/** Dark keycap for the one primary action. */
const keycapPrimary = 'inline-flex h-8 items-center border border-b-2 border-neutral-900 bg-neutral-800 px-3 text-sm font-medium text-white hover:bg-neutral-700'

export default function CustomSessionDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="custom-session-title"
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="modal m-auto w-[calc(100%-2rem)] max-w-lg border border-neutral-300 bg-white p-0 text-neutral-900"
    >
      <header className="flex items-center justify-between border-b border-neutral-300 px-5 py-3">
        <h2 id="custom-session-title" className="font-semibold">Custom study session</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-8 items-center justify-center text-neutral-600 hover:bg-neutral-100">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <div className="max-h-[70vh] overflow-y-auto">
        <fieldset className="border-b border-neutral-200 px-5 py-4">
          <legend className={`${sectionLabel} float-left mb-2 w-full`}>Decks</legend>
          <div className="clear-both flex flex-col">
            {decks.map((d, i) => (
              <label key={d.id} className="flex items-center gap-3 border-b border-neutral-200 py-1.5 text-sm last:border-b-0">
                <input type="checkbox" defaultChecked={i === 0} className="size-4" />
                <span className="flex-1">{d.name}</span>
                <span className="text-xs text-neutral-600">{d.cardCount} cards</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="border-b border-neutral-200 px-5 py-4">
          <legend className={`${sectionLabel} float-left mb-2 w-full`}>Include</legend>
          <div className="clear-both grid grid-cols-2 gap-x-4 gap-y-1.5">
            {include.map((o, i) => (
              <label key={o} className="flex items-center gap-2 text-sm">
                <input type="radio" name="include" defaultChecked={i === 0} className="size-4" />
                {o}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="border-b border-neutral-200 px-5 py-4">
          <legend className={`${sectionLabel} float-left mb-2 w-full`}>Tags</legend>
          <div className="clear-both flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <button key={t} type="button" aria-pressed="false" className="h-7 border border-neutral-300 px-2 text-xs text-neutral-700 hover:border-neutral-400">
                {t}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-3 gap-4 px-5 py-4">
          <label className="flex flex-col gap-1.5">
            <span className={sectionLabel}>Card limit</span>
            <input type="number" min={1} defaultValue={20} className={field} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={sectionLabel}>Order</span>
            <select className={field}>
              <option>Shuffled</option>
              <option>In order</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={sectionLabel}>Show first</span>
            <select className={field}>
              <option>Front</option>
              <option>Back</option>
            </select>
          </label>
        </div>
      </div>

      <footer className="flex items-center gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
        <span className="flex-1 text-sm text-neutral-600">[ # ] cards selected</span>
        <button type="button" onClick={onClose} className={`inline-flex items-center ${keycapClass}`}>Cancel</button>
        <button type="button" onClick={onClose} className={keycapPrimary}>Start session</button>
      </footer>
    </dialog>
  )
}
