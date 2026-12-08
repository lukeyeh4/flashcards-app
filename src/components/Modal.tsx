import { useEffect, useId, useRef, type ReactNode } from 'react'

// Centered native <dialog> with the vignette backdrop (see `dialog.modal` in index.css and DESIGN.md).
// Esc, the ✕, and a backdrop click all call onClose.
export default function Modal({
  open,
  onClose,
  title,
  width = 'max-w-lg',
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  /** Tailwind max-width class. */
  width?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`modal m-auto w-[calc(100%-2rem)] ${width} border border-neutral-300 bg-white p-0 text-neutral-900`}
    >
      <header className="flex items-center justify-between border-b border-neutral-300 px-5 py-3">
        <h2 id={titleId} className="font-semibold">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-8 items-center justify-center text-neutral-600 hover:bg-neutral-100">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      {children}
    </dialog>
  )
}
