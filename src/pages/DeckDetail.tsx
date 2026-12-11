import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CardDialog from '../components/CardDialog'
import CardList from '../components/CardList'
import Dropdown, { keycapOpenClass, keycapPrimaryClass, keycapSurfaceClass, menuItemClass } from '../components/Dropdown'
import ImportDialog from '../components/ImportDialog'
import SearchField from '../components/SearchField'
import { cardsForDeck, deckById, folderPath, useDataVersion, type Card } from '../data/sample'

// Deck page: title + one primary action (Study), real counts, then the cards. See DESIGN.md.

const pageKey = `${keycapSurfaceClass} inline-flex h-11 items-center px-4 active:translate-y-px active:border-b!`
const toolKey = `${keycapSurfaceClass} inline-flex h-8 items-center active:translate-y-px active:border-b!`
const statuses = ['New', 'Learning', 'Known'] as const

export default function DeckDetail() {
  useDataVersion() // re-render after an import adds cards
  const deck = deckById(useParams().deckId)
  const cards = cardsForDeck(deck.id)
  const [query, setQuery] = useState('')
  const [hideBacks, setHideBacks] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  /** Card dialog: 'new' to add, a card to edit, null when closed. */
  const [editing, setEditing] = useState<Card | 'new' | null>(null)

  const q = query.trim().toLowerCase()
  const shown = q ? cards.filter((c) => `${c.front} ${c.back}`.toLowerCase().includes(q)) : cards

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end gap-4">
        <div className="min-w-60 flex-1">
          <nav aria-label="Breadcrumb" className="mb-2 text-sm text-neutral-600">
            <Link to="/decks" className="hover:text-neutral-900">Decks</Link> /
            {folderPath(deck.folderId).map((f) => (
              <span key={f.id}>
                {' '}
                <Link to={`/decks/folder/${f.id}`} className="hover:text-neutral-900">{f.name}</Link> /
              </span>
            ))}
          </nav>
          <h1 className="text-3xl font-bold">{deck.name}</h1>
        </div>
        <div className="flex gap-2">
          <Link to={`/decks/${deck.id}/test`} className={pageKey}>Practice test</Link>
          <Link to={`/decks/${deck.id}/study`} className={`h-11 px-5 ${keycapPrimaryClass}`}>Study</Link>
          <Dropdown
            label={<span aria-hidden="true">⋯</span>}
            ariaLabel="More deck actions"
            align="end"
            buttonClassName={`${keycapSurfaceClass} h-11 w-11 justify-center px-0!`}
          >
            {(close) => [
              <button
                key="import"
                type="button"
                role="menuitem"
                onClick={() => {
                  close()
                  setImportOpen(true)
                }}
                className={menuItemClass}
              >
                Import cards…
              </button>,
              ...['Export', 'Rename deck', 'Delete deck'].map((a) => (
                <button key={a} type="button" role="menuitem" aria-disabled="true" onClick={() => close()} className={menuItemClass}>
                  {a}
                  <span className="text-xs">Soon</span>
                </button>
              )),
            ]}
          </Dropdown>
        </div>
      </header>

      {/* Progress: joined square cells with real counts. */}
      <dl className="grid grid-cols-3 border border-neutral-300 bg-white">
        {statuses.map((s) => (
          <div key={s} className="border-l border-neutral-300 px-4 py-3 first:border-l-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-600">{s}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{cards.filter((c) => c.status === s).length}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="cards-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="cards-heading" className="w-full text-xl font-semibold sm:w-auto sm:flex-1">
            Cards <span className="font-normal text-neutral-600 tabular-nums">{cards.length}</span>
          </h2>
          <SearchField label="Search cards" value={query} onChange={setQuery} />
          <button type="button" aria-pressed={hideBacks} onClick={() => setHideBacks((h) => !h)} className={`${toolKey} ${hideBacks ? keycapOpenClass : ''}`}>
            Hide definitions
          </button>
          <button type="button" onClick={() => setEditing('new')} className={toolKey}>+ Add card</button>
        </div>

        <CardList
          cards={shown}
          hideBacks={hideBacks}
          inset="px-0"
          empty={query ? `No cards match “${query}”.` : 'No cards yet.'}
          onEdit={setEditing}
        />
      </section>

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
