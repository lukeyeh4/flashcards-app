import { useEffect, useId, useRef, type ReactNode } from 'react'
import { CloseButton } from './XIcon'

// Centered native <dialog> with the vignette backdrop (see `dialog.modal` in index.css and DESIGN.md).
// Esc, the close (X) button, and a backdrop click all call onClose (unless `guard` holds them).
// It never grows past the window: a child marked `modal-scroll` scrolls instead (see CardDialog).
export default function Modal({
  open,
  onClose,
  title,
  width = 'max-w-lg',
  guard,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  /** Tailwind max-width class. */
  width?: string
  /** Return true to keep the dialog open on Esc / X / backdrop (e.g. to ask about unsaved changes). */
  guard?: () => boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const requestClose = () => {
    if (!guard?.()) onClose()
  }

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
      // Esc: route through requestClose instead of letting the browser close it.
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      // The browser can still force a close (e.g. repeated Esc); keep our state in step.
      onClose={() => open && onClose()}
      // Rich-text editors (ProseMirror) swallow Esc, so the browser never cancels: do it here.
      onKeyDown={(e) => {
        if (e.key === 'Escape' && e.defaultPrevented && e.target instanceof HTMLElement && e.target.isContentEditable) requestClose()
      }}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && requestClose()}
      className={`modal m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col open:flex ${width} border border-neutral-300 bg-white p-0 text-neutral-900`}
    >
      <header className="flex flex-none items-center justify-between border-b border-neutral-300 px-5 py-3">
        <h2 id={titleId} className="font-semibold">{title}</h2>
        <CloseButton onClick={requestClose} />
      </header>
      {children}
    </dialog>
  )
}
