import { useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ItemActionDialog, ItemMenu, type Action, type Item } from './ItemActions'
import { cardsForDeck, decksUnder, type Deck, type Folder } from '../data/sample'
import { colorOf, deckPaint } from '../data/deckColors'

// Decks as card stacks and folders as manila folders, on the desk (DESIGN.md › Deck stack, Folder).
// A stack is thicker with more cards; the cards you know form a green band at its base.

const INK = '#2a241d'
const MUTED = '#5e5244'
const BAND = { low: '#bcd8ae', edge: '#5e9474' }
const plural = (n: number, w: string) => `${n} ${n === 1 ? w : `${w}s`}`

/** Layered box-shadows: one paper layer per step, the bottom `known` layers in the band colour. */
export function stackShadow(layers: number, known: number, low: string, edge: string, drop = true) {
  const parts: string[] = []
  for (let k = 1; k <= layers; k++) {
    const c = k > layers - known ? BAND : { low, edge }
    parts.push(`0 ${4 * k}px 0 -${k}px ${c.low}`, `0 ${4 * k + 1}px 0 -${k}px ${c.edge}`)
  }
  if (drop) parts.push(`0 ${4 * layers + 12}px 26px rgb(60 40 15 / 0.2)`)
  return parts.join(', ')
}

/** Paper layers under a deck's top card: 0 when empty, then one per card up to 6. */
export const layersFor = (cards: number) => (cards === 0 ? 0 : Math.min(6, Math.max(2, cards)))

/** Right-click (or long-press) opens the item's menu at the pointer. */
function useContextMenu() {
  const [openAt, setOpenAt] = useState<{ x: number; y: number; key: number } | null>(null)
  return {
    openAt,
    onContextMenu: (ev: MouseEvent) => {
      ev.preventDefault()
      setOpenAt({ x: ev.clientX, y: ev.clientY, key: Date.now() })
    },
  }
}

type OnAction = (item: Item, action: Action) => void

function DeckStack({ deck, context, onAction }: { deck: Deck; context?: string; onAction: OnAction }) {
  const navigate = useNavigate()
  const menu = useContextMenu()
  const cards = cardsForDeck(deck.id)
  const known = cards.filter((c) => c.status === 'Known').length
  const layers = layersFor(cards.length)
  const band = cards.length ? Math.round((layers * known) / cards.length) : 0
  const p = deckPaint[colorOf(deck)]
  return (
    <div className="lift group/card relative" style={{ marginBottom: 4 * layers }} onContextMenu={menu.onContextMenu}>
      <Link
        to={`/decks/${deck.id}`}
        aria-label={`${deck.name}, ${plural(cards.length, 'card')}${known ? `, ${known} known` : ''}`}
        className="flex min-h-[150px] flex-col justify-between gap-3 rounded-[14px] px-[22px] pt-[22px] pb-5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink"
        style={{ color: INK, background: `linear-gradient(170deg, ${p.face}, ${p.low})`, boxShadow: `${stackShadow(layers, band, p.low, p.edge)}, inset 0 1px 0 rgb(255 255 255 / 0.8)` }}
      >
        <span className="flex flex-col gap-1 pr-8">
          {context && <span className="text-xs font-semibold" style={{ color: MUTED }}>{context}</span>}
          <span className="text-[21px] leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]">{deck.name}</span>
        </span>
        <span className="text-sm font-semibold" style={{ color: MUTED }}>{plural(cards.length, 'card')}</span>
      </Link>
      <div className="absolute top-2.5 right-2.5" style={{ color: INK }}>
        <ItemMenu
          item={{ kind: 'deck', id: deck.id }}
          name={deck.name}
          icon="more"
          hidden
          openAt={menu.openAt}
          first={{ label: 'Study', run: () => navigate(`/decks/${deck.id}/study`) }}
          onAction={(a) => onAction({ kind: 'deck', id: deck.id }, a)}
        />
      </div>
    </div>
  )
}

function FolderStack({ folder, context, onAction }: { folder: Folder; context?: string; onAction: OnAction }) {
  const navigate = useNavigate()
  const menu = useContextMenu()
  const inside = decksUnder(folder.id)
  // The decks inside peek out of the folder, in their colours.
  const sheets = inside.slice(0, 2).map((d) => deckPaint[colorOf(d)].face)
  return (
    <div className="lift group/card relative h-[180px]" onContextMenu={menu.onContextMenu}>
      <Link
        to={`/decks/folder/${folder.id}`}
        aria-label={`${folder.name} folder, ${plural(inside.length, 'deck')}`}
        className="absolute inset-0 rounded-[14px] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <span aria-hidden="true" className="absolute inset-x-0 top-3.5 bottom-0 rounded-[6px_14px_14px_14px] bg-linear-to-b from-[#c9963f] to-[#b9852f] shadow-[0_14px_26px_rgb(60_40_15/0.28)]" />
        <span aria-hidden="true" className="absolute top-0 left-0 h-[26px] w-[100px] rounded-t-[10px] bg-[#c9963f]" />
        {sheets.map((color, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute h-[70px] rounded-md shadow-[0_1px_2px_rgb(60_40_15/0.18)]"
            style={{ background: color, left: i ? 28 : 16, right: i ? 14 : 24, top: i ? 32 : 24, rotate: i ? '1.3deg' : '-1.6deg' }}
          />
        ))}
        <span
          className="absolute inset-x-0 top-[60px] bottom-0 flex items-end justify-between gap-3 rounded-xl bg-linear-to-b from-[#ebc27a] to-[#ddae5f] px-5 py-[18px] shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_-2px_4px_rgb(90_60_20/0.15)]"
          style={{ color: '#3a2c16' }}
        >
          <span className="flex min-w-0 flex-col gap-0.5">
            {context && <span className="text-xs font-semibold text-[#5a4423]">{context}</span>}
            <span className="truncate text-[21px] font-extrabold tracking-tight">{folder.name}</span>
          </span>
          <span className="flex-none text-sm font-bold text-[#5a4423]">{plural(inside.length, 'deck')}</span>
        </span>
      </Link>
      <div className="absolute top-5 right-2.5" style={{ color: '#3a2c16' }}>
        <ItemMenu
          item={{ kind: 'folder', id: folder.id }}
          name={folder.name}
          icon="more"
          hidden
          openAt={menu.openAt}
          first={{ label: 'Study folder', run: () => navigate(`/decks/folder/${folder.id}/study`) }}
          onAction={(a) => onAction({ kind: 'folder', id: folder.id }, a)}
        />
      </div>
    </div>
  )
}

/** Folders then decks, in one grid, with their Rename / Move / Delete dialogs. */
export default function StackGrid({
  folders,
  decks,
  context,
  onNewDeckIn,
}: {
  folders: Folder[]
  decks: Deck[]
  /** Shown above each name, e.g. the containing folder while searching. */
  context?: (item: Folder | Deck) => string | undefined
  /** A folder's "New deck here…". */
  onNewDeckIn: (folderId: string) => void
}) {
  const [target, setTarget] = useState<{ item: Item; action: Exclude<Action, 'new-deck'> } | null>(null)
  const [open, setOpen] = useState(false)
  const onAction: OnAction = (item, action) => {
    if (action === 'new-deck') return onNewDeckIn(item.id)
    setTarget({ item, action })
    setOpen(true)
  }
  return (
    <>
      <div className="grid grid-cols-1 gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {folders.map((f) => (
          <FolderStack key={f.id} folder={f} context={context?.(f)} onAction={onAction} />
        ))}
        {decks.map((d) => (
          <DeckStack key={d.id} deck={d} context={context?.(d)} onAction={onAction} />
        ))}
      </div>
      <ItemActionDialog item={target?.item ?? null} action={target?.action ?? 'rename'} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
