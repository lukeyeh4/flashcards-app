import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import CardDialog from '../components/CardDialog'
import CardList from '../components/CardList'
import Dropdown, { menuItemClass } from '../components/Dropdown'
import ImportDialog from '../components/ImportDialog'
import { ItemActionDialog } from '../components/ItemActions'
import SearchField from '../components/SearchField'
import { cardsForDeck, deckById, folderPath, useDataVersion, type Card, type Deck } from '../data/sample'
import NotFound from './NotFound'

// Deck page: title, one primary action (Study), then the cards as white card stock. See DESIGN.md › Deck page.

function MoreIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </svg>
  )
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  )
}

export default function DeckDetail() {
  useDataVersion() // re-render after an import adds cards
  const deck = deckById(useParams().deckId)
  if (!deck) return <NotFound what="deck" />
  return <DeckPage key={deck.id} deck={deck} />
}

function DeckPage({ deck }: { deck: Deck }) {
  const cards = cardsForDeck(deck.id)
  const [query, setQuery] = useState('')
  const [hideBacks, setHideBacks] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [deckAction, setDeckAction] = useState<'rename' | 'delete' | null>(null)
  const navigate = useNavigate()
  /** Card dialog: 'new' to add, a card to edit, null when closed. */
  const [editing, setEditing] = useState<Card | 'new' | null>(null)

  const q = query.trim().toLowerCase()
  const shown = q ? cards.filter((c) => `${c.front} ${c.back}`.toLowerCase().includes(q)) : cards

  return (
    <div className="flex flex-col gap-9">
      <header className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="min-w-60 flex-1">
          <nav aria-label="Breadcrumb" className="mb-1.5 text-[15px] font-semibold text-neutral-600">
            <Link to="/decks" className="hover:text-neutral-900">Decks</Link>
            {folderPath(deck.folderId).map((f) => (
              <span key={f.id}>
                {' / '}
                <Link to={`/decks/folder/${f.id}`} className="hover:text-neutral-900">{f.name}</Link>
              </span>
            ))}
          </nav>
          <h1 className="text-[40px] leading-tight font-extrabold tracking-[-0.025em] [overflow-wrap:anywhere]">{deck.name}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Dropdown label={<MoreIcon />} ariaLabel="More deck actions" align="end" buttonClassName="quiet size-11">
            {(close) =>
              (['import', 'rename', 'delete'] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    if (a === 'import') {
                      close()
                      setImportOpen(true)
                    } else {
                      close(true)
                      setDeckAction(a)
                    }
                  }}
                  className={menuItemClass}
                >
                  {{ import: 'Import cards…', rename: 'Edit deck…', delete: 'Delete deck…' }[a]}
                </button>
              ))
            }
          </Dropdown>
          <Link to={`/decks/${deck.id}/test`} className="key h-12 px-5 text-[15px]">Practice test</Link>
          <Link to={`/decks/${deck.id}/study`} className="key key-primary h-12 px-7 text-[15px]">Study</Link>
        </div>
      </header>

      <section aria-labelledby="cards-heading" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="cards-heading" className="w-full text-[22px] font-extrabold tracking-tight sm:w-auto sm:flex-1">Cards</h2>
          {cards.length > 0 && (
            <>
              <SearchField label="Search cards" value={query} onChange={setQuery} className="w-full sm:w-56" />
              <button
                type="button"
                aria-pressed={hideBacks}
                aria-label="Hide definitions"
                title="Hide definitions"
                onClick={() => setHideBacks((h) => !h)}
                className={`size-10 ${hideBacks ? 'inset text-neutral-900' : 'quiet'}`}
              >
                <EyeIcon off={hideBacks} />
              </button>
            </>
          )}
          <button type="button" onClick={() => setEditing('new')} className="key h-10 px-4 text-sm">+ Add card</button>
        </div>

        <CardList
          cards={shown}
          hideBacks={hideBacks}
          empty={query ? `No cards match “${query}”.` : 'No cards yet. Add one, or import a list from the ⋯ menu.'}
          onEdit={setEditing}
        />
      </section>

      <ItemActionDialog
        item={{ kind: 'deck', id: deck.id }}
        action={deckAction ?? 'rename'}
        open={deckAction !== null}
        onClose={() => {
          setDeckAction(null)
          // Deleted: back to where the deck was.
          if (!deckById(deck.id)) navigate(deck.folderId ? `/decks/folder/${deck.folderId}` : '/decks')
        }}
      />
      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} intoDeck={deck} />
      <CardDialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        deckId={deck.id}
        card={editing === 'new' || editing === null ? undefined : editing}
      />
    </div>
  )
}
