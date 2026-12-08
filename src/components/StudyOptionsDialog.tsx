import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Modal from './Modal'
import { studyMethods } from '../study/methods'
import type { Deck } from '../data/sample'

// "Study" → pick how. Ruled rows; methods not built yet show "Soon".

const row = 'flex min-h-12 w-full items-center justify-between gap-4 border-b border-neutral-200 px-5 py-2 text-sm last:border-b-0'

export default function StudyOptionsDialog({ open, deck, onClose }: { open: boolean; deck: Deck; onClose: () => void }) {
  const listRef = useRef<HTMLUListElement>(null)
  // Start on the first method rather than the ✕. (Runs after Modal has called showModal.)
  useEffect(() => {
    if (open) listRef.current?.querySelector('a')?.focus()
  }, [open])
  return (
    <Modal open={open} onClose={onClose} title={`Study ${deck.name}`} width="max-w-sm">
      <ul ref={listRef}>
        {studyMethods.map((m) => (
          <li key={m.label}>
            {m.path ? (
              <Link to={m.path(deck.id)} onClick={onClose} className={`${row} outline-none hover:bg-neutral-50 focus-visible:bg-neutral-50`}>
                {m.label}
                <span aria-hidden="true" className="text-neutral-400">→</span>
              </Link>
            ) : (
              <span aria-disabled="true" className={`${row} text-neutral-500`}>
                {m.label}
                <span className="text-xs">Soon</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </Modal>
  )
}
