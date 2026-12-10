import { useState } from 'react'
import { Link } from 'react-router-dom'
import CardList from '../components/CardList'
import DeckGrid from '../components/DeckGrid'
import { keycapPrimaryClass } from '../components/Dropdown'
import NewItemDialog from '../components/NewItemDialog'
import SearchField from '../components/SearchField'
import { cardsForDeck, decks, folderById, folders, useDataVersion, type Deck } from '../data/sample'

// Home: pick up where you left off, real totals, recent decks; search across everything.
// One primary action (Resume). See DESIGN.md › Home.

const statuses = ['New', 'Learning', 'Known'] as const
const sectionTitle = 'text-xl font-semibold'

/** Hours since a "last studied" label ("2h ago", "yesterday", "3d ago", "1w ago", "never"), for sorting. */
function hoursAgo(label: string): number {
  const n = Number(label.match(/\d+/)?.[0] ?? 1)
  if (label === 'yesterday') return 24
  if (label.includes('h ago')) return n
  if (label.includes('d ago')) return n * 24
  if (label.includes('w ago')) return n * 168
  return Infinity
}

/** Decks you've studied, most recent first. */
function recentDecks(): Deck[] {
  return decks.filter((d) => hoursAgo(d.lastStudied) < Infinity).sort((a, b) => hoursAgo(a.lastStudied) - hoursAgo(b.lastStudied))
}

export default function Home() {
  useDataVersion() // re-render after edits from box menus
  const [query, setQuery] = useState('')
  const [newOpen, setNewOpen] = useState(false)
  /** Folder for New deck (a folder box's "New deck here…"). */
  const [newIn, setNewIn] = useState<string | undefined>()
  const newDeck = (folderId?: string) => {
    setNewIn(folderId)
    setNewOpen(true)
  }
  const q = query.trim().toLowerCase()
  const recent = recentDecks()
  const resume = recent[0]
  const allCards = decks.flatMap((d) => cardsForDeck(d.id))

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end gap-3">
        <h1 className="flex-1 basis-full text-3xl font-bold sm:basis-0">Home</h1>
        <SearchField label="Search decks and cards" value={query} onChange={setQuery} className="w-full sm:w-80" />
      </header>

      {q ? (
        <SearchResults q={q} query={query.trim()} onNewDeckIn={newDeck} />
      ) : (
        <>
          {resume ? (
            <ContinueBox deck={resume} />
          ) : (
            // Nothing studied yet: the primary becomes making a deck.
            <section className="flex flex-wrap items-center gap-4 border border-neutral-300 bg-white px-5 py-4">
              <p className="flex-1 text-sm text-neutral-700">Nothing studied yet.</p>
              <button type="button" onClick={() => newDeck()} className={`h-11 px-5 ${keycapPrimaryClass}`}>
                + New deck
              </button>
            </section>
          )}

          <section aria-labelledby="overview" className="flex flex-col gap-3">
            <h2 id="overview" className={sectionTitle}>Overview</h2>
            <dl className="grid grid-cols-2 border border-neutral-300 bg-white sm:grid-cols-4">
              {[['Cards', allCards.length] as const, ...statuses.map((s) => [s, allCards.filter((c) => c.status === s).length] as const)].map(([label, n], i) => (
                <div key={label} className={`border-neutral-300 px-4 py-3 ${i % 2 ? 'border-l' : ''} ${i >= 2 ? 'border-t sm:border-t-0' : ''} ${i === 2 ? 'sm:border-l' : ''}`}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-600">{label}</dt>
                  <dd className="mt-1 text-2xl font-semibold tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
          </section>

          {recent.length > 0 && (
            <section aria-labelledby="recent" className="flex flex-col gap-3">
              <div className="flex items-baseline gap-3">
                <h2 id="recent" className={`flex-1 ${sectionTitle}`}>Recent decks</h2>
                <Link to="/decks" className="text-sm text-neutral-700 underline-offset-2 hover:text-neutral-900 hover:underline">
                  All decks
                </Link>
              </div>
              <DeckGrid folders={[]} decks={recent.slice(0, 3)} context={(d) => folderOf(d)} onNewDeckIn={newDeck} />
            </section>
          )}
        </>
      )}

      <NewItemDialog kind="deck" open={newOpen} onClose={() => setNewOpen(false)} folderId={newIn} />
    </div>
  )
}

/** The folder a deck lives in (shown above its name), if any. */
function folderOf(item: { folderId?: string } | object): string | undefined {
  return 'folderId' in item && item.folderId ? folderById(item.folderId)?.name : undefined
}

/** The most recently studied deck, with its progress and the page's primary action. */
function ContinueBox({ deck }: { deck: Deck }) {
  const cards = cardsForDeck(deck.id)
  const known = cards.filter((c) => c.status === 'Known').length
  const learning = cards.filter((c) => c.status === 'Learning').length
  const pct = (n: number) => `${(n / Math.max(1, cards.length)) * 100}%`
  return (
    <section aria-labelledby="continue" className="flex flex-wrap items-center gap-x-6 gap-y-4 border border-neutral-300 bg-white px-5 py-4">
      <div className="flex min-w-60 flex-1 flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Continue</span>
        <Link id="continue" to={`/decks/${deck.id}`} className="font-display text-lg font-semibold underline-offset-2 hover:underline">
          {deck.name}
        </Link>
        <span className="text-sm text-neutral-600">
          {cards.length} cards · studied {deck.lastStudied}
        </span>
        <span role="img" aria-label={`${known} known, ${learning} learning, ${cards.length - known - learning} new`} className="pencil mt-1.5 flex h-1.5 w-full max-w-md bg-track">
          <span className="bg-known" style={{ width: pct(known) }} />
          <span className="bg-learning" style={{ width: pct(learning) }} />
        </span>
      </div>
      <Link to={`/decks/${deck.id}/study`} className={`h-11 px-6 ${keycapPrimaryClass}`}>
        Resume
      </Link>
    </section>
  )
}

/** Matching decks (as boxes) and cards (as the card list). */
function SearchResults({ q, query, onNewDeckIn }: { q: string; query: string; onNewDeckIn: (folderId: string) => void }) {
  const deckHits = decks.filter((d) => d.name.toLowerCase().includes(q))
  const folderHits = folders.filter((f) => f.name.toLowerCase().includes(q))
  const cardHits = decks.flatMap((d) => cardsForDeck(d.id)).filter((c) => `${c.front} ${c.back}`.toLowerCase().includes(q))
  if (deckHits.length + folderHits.length + cardHits.length === 0) {
    return <p className="text-sm text-neutral-600">Nothing matches “{query}”.</p>
  }
  return (
    <>
      {deckHits.length + folderHits.length > 0 && (
        <section aria-labelledby="hits-decks" className="flex flex-col gap-3">
          <h2 id="hits-decks" className={sectionTitle}>Decks</h2>
          <DeckGrid
            folders={folderHits}
            decks={deckHits}
            context={(item) => ('parentId' in item && item.parentId ? folderById(item.parentId)?.name : folderOf(item))}
            onNewDeckIn={onNewDeckIn}
          />
        </section>
      )}
      {cardHits.length > 0 && (
        <section aria-labelledby="hits-cards" className="flex flex-col gap-3">
          <h2 id="hits-cards" className={sectionTitle}>
            Cards <span className="font-normal text-neutral-600 tabular-nums">{cardHits.length}</span>
          </h2>
          <CardList cards={cardHits} inset="px-0" />
        </section>
      )}
    </>
  )
}
