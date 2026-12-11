import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CardList from '../components/CardList'
import NewItemDialog from '../components/NewItemDialog'
import StackGrid, { layersFor, stackShadow } from '../components/Stacks'
import { colorOf, deckPaint } from '../data/deckColors'
import { cardsForDeck, decks, folderById, folders, useDataVersion, type Deck } from '../data/sample'

// Home: a greeting, the deck you were last on (one green Study key), then your decks.
// Searching in the top bar shows results here (/?q=…). See DESIGN.md › Home.

const h2 = 'text-[22px] font-extrabold tracking-tight'

function greeting(hour = new Date().getHours()) {
  return hour < 5 ? 'Good evening' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

/** Decks you've studied most recently first, then the rest in their usual order. */
function decksByRecent(): Deck[] {
  return [...decks].sort((a, b) => (b.lastStudiedAt ?? 0) - (a.lastStudiedAt ?? 0))
}

export default function Home() {
  useDataVersion() // re-render after edits from stack menus
  const query = (useSearchParams()[0].get('q') ?? '').trim()
  const [newOpen, setNewOpen] = useState(false)
  /** Folder for New deck (a folder's "New deck here…"). */
  const [newIn, setNewIn] = useState<string | undefined>()
  const newDeck = (folderId?: string) => {
    setNewIn(folderId)
    setNewOpen(true)
  }
  const ordered = decksByRecent()
  const resume = ordered.find((d) => d.lastStudiedAt)

  return (
    <div className="flex flex-col gap-10">
      {query ? (
        <SearchResults query={query} onNewDeckIn={newDeck} />
      ) : (
        <>
          <h1 className="text-[40px] leading-tight font-extrabold tracking-[-0.025em]">{greeting()}</h1>
          {resume && <ContinueStack deck={resume} />}
          {decks.length === 0 ? (
            <section className="flex flex-col items-start gap-5">
              <p className="text-lg text-neutral-700">Make your first deck to start studying.</p>
              <button type="button" onClick={() => newDeck()} className="key key-primary h-12 px-6 text-base">
                + New deck
              </button>
            </section>
          ) : (
            <section aria-labelledby="your-decks" className="flex flex-col gap-5">
              <div className="flex items-baseline gap-3">
                <h2 id="your-decks" className={`flex-1 ${h2}`}>Your decks</h2>
                {decks.length > 6 && (
                  <Link to="/decks" className="text-[15px] font-bold text-neutral-600 hover:text-neutral-900">
                    All decks
                  </Link>
                )}
              </div>
              <StackGrid folders={[]} decks={ordered.slice(0, 6)} context={folderOf} onNewDeckIn={newDeck} />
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

/** The last deck you studied, as a big stack with the page's one primary action. */
function ContinueStack({ deck }: { deck: Deck }) {
  const cards = cardsForDeck(deck.id)
  const known = cards.filter((c) => c.status === 'Known').length
  const layers = layersFor(cards.length)
  const band = cards.length ? Math.round((layers * known) / cards.length) : 0
  const p = deckPaint[colorOf(deck)]
  return (
    <section
      aria-labelledby="continue"
      className="flex flex-wrap items-end gap-x-8 gap-y-5 rounded-[18px] px-8 pt-7 pb-7"
      style={{ marginBottom: 4 * layers, color: '#2a241d', background: `linear-gradient(170deg, ${p.face}, ${p.low})`, boxShadow: `${stackShadow(layers, band, p.low, p.edge)}, inset 0 1px 0 rgb(255 255 255 / 0.8)` }}
    >
      <div className="flex min-w-60 flex-1 flex-col gap-2">
        <span className="text-[13px] font-extrabold tracking-[0.08em] text-[#2f6249] uppercase">Continue</span>
        <Link id="continue" to={`/decks/${deck.id}`} className="text-[34px] leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere] hover:underline">
          {deck.name}
        </Link>
      </div>
      <Link to={`/decks/${deck.id}/study`} className="key key-primary h-[52px] px-8 text-base">
        Study
      </Link>
    </section>
  )
}

/** Matching folders and decks (as stacks) and cards. */
function SearchResults({ query, onNewDeckIn }: { query: string; onNewDeckIn: (folderId: string) => void }) {
  const q = query.toLowerCase()
  const deckHits = decks.filter((d) => d.name.toLowerCase().includes(q))
  const folderHits = folders.filter((f) => f.name.toLowerCase().includes(q))
  const cardHits = decks.flatMap((d) => cardsForDeck(d.id)).filter((c) => `${c.front} ${c.back}`.toLowerCase().includes(q))
  return (
    <>
      <h1 className="text-[40px] leading-tight font-extrabold tracking-[-0.025em]">“{query}”</h1>
      {deckHits.length + folderHits.length + cardHits.length === 0 && <p className="text-lg text-neutral-700">Nothing matches.</p>}
      {deckHits.length + folderHits.length > 0 && (
        <section aria-labelledby="hits-decks" className="flex flex-col gap-5">
          <h2 id="hits-decks" className={h2}>Decks</h2>
          <StackGrid
            folders={folderHits}
            decks={deckHits}
            context={(item) => ('parentId' in item && item.parentId ? folderById(item.parentId)?.name : folderOf(item))}
            onNewDeckIn={onNewDeckIn}
          />
        </section>
      )}
      {cardHits.length > 0 && (
        <section aria-labelledby="hits-cards" className="flex flex-col gap-5">
          <h2 id="hits-cards" className={h2}>Cards</h2>
          <CardList cards={cardHits} />
        </section>
      )}
    </>
  )
}
