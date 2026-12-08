import { useState } from 'react'
import { Link } from 'react-router-dom'
import { decks, type Deck } from '../data/sample'
import StudyOptionsDialog from './StudyOptionsDialog'
import { keycapSurfaceClass } from './Dropdown'

// Decks as a ruled list, same rhythm as CardList (see DESIGN.md › Deck list).
// Name opens the deck page; Study is a quiet keycap (the page's primary action lives in its header).

const studyKey = `${keycapSurfaceClass} inline-flex h-8 flex-none items-center active:translate-y-px active:border-b!`

export default function DeckList() {
  // The deck stays set after closing so the title doesn't change while the dialog fades out.
  const [studying, setStudying] = useState<Deck>(decks[0])
  const [open, setOpen] = useState(false)
  return (
    <>
      <ul aria-label="Decks" className="border border-neutral-300 bg-white">
        {decks.map((d) => (
          <li key={d.id} className="flex items-center gap-4 border-b border-neutral-200 px-4 py-3 last:border-b-0 hover:bg-neutral-50">
            <Link to={`/decks/${d.id}`} className="group flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-medium underline-offset-2 group-hover:underline">{d.name}</span>
              <span className="text-sm text-neutral-600">
                {d.cardCount} cards · studied {d.lastStudied}
              </span>
            </Link>
            <button type="button" aria-haspopup="dialog" aria-label={`Study ${d.name}`} onClick={() => {
                setStudying(d)
                setOpen(true)
              }} className={studyKey}>
              Study
            </button>
          </li>
        ))}
      </ul>
      <StudyOptionsDialog open={open} deck={studying} onClose={() => setOpen(false)} />
    </>
  )
}
