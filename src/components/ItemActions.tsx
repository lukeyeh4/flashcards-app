import { useEffect, useRef, useState, type FormEvent } from 'react'
import DeckColorPicker from './DeckColorPicker'
import Dropdown, { menuItemClass } from './Dropdown'
import { colorOf, type DeckColor } from '../data/deckColors'
import Modal from './Modal'
import Select, { type SelectOption } from './Select'
import {
  decksUnder,
  deleteDeck,
  deleteFolder,
  duplicateDeck,
  folderAndDescendants,
  folderById,
  folderPath,
  folders,
  foldersIn,
  decksIn,
  moveItem,
  renameItem,
  setDeckColor,
  deckById,
} from '../data/sample'

// Per-box actions on the Decks page (see DESIGN.md › Box menu): a faint menu button in the
// box's top-right corner, and the small dialogs its items open.

export type Item = { kind: 'deck' | 'folder'; id: string }
export type Action = 'rename' | 'move' | 'delete' | 'new-deck'

/** Three-line (hamburger) icon, square caps to match the X icon. */
function MenuIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M5 7h14M5 12h14M5 17h14" />
    </svg>
  )
}

/** Three dots: "more options for this item" (flashcard designs). */
function MoreIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5.5" cy="12" r="1.9" />
      <circle cx="12" cy="12" r="1.9" />
      <circle cx="18.5" cy="12" r="1.9" />
    </svg>
  )
}

/** The corner button. Faint until the box (`group/box`) is hovered, it's focused, or its menu is open.
 *  Flashcard designs: `icon="more"` (⋯), `hidden` (invisible until the card is hovered/focused; faint on touch),
 *  `first` (an extra first item, e.g. Open deck / Study folder), `openAt` (right-click position). */
export function ItemMenu({
  item,
  name,
  onAction,
  icon = 'menu',
  hidden = false,
  first,
  openAt,
}: {
  item: Item
  name: string
  onAction: (a: Action) => void
  icon?: 'menu' | 'more'
  hidden?: boolean
  first?: { label: string; run: () => void }
  openAt?: { x: number; y: number; key: number } | null
}) {
  const base: { label: string; run: () => void }[] =
    item.kind === 'deck'
      ? [
          { label: 'Edit…', run: () => onAction('rename') },
          { label: 'Move to…', run: () => onAction('move') },
          { label: 'Duplicate', run: () => duplicateDeck(item.id) },
          { label: 'Delete…', run: () => onAction('delete') },
        ]
      : [
          { label: 'Rename…', run: () => onAction('rename') },
          { label: 'Move to…', run: () => onAction('move') },
          { label: 'New deck here…', run: () => onAction('new-deck') },
          { label: 'Delete…', run: () => onAction('delete') },
        ]
  const items = first ? [first, ...base] : base
  const rest = hidden
    ? 'opacity-0 group-hover/card:opacity-100 group-focus-within/card:opacity-100 [@media(hover:none)]:opacity-60'
    : 'opacity-35 group-hover/box:opacity-100'
  return (
    <Dropdown
      label={icon === 'more' ? <MoreIcon /> : <MenuIcon />}
      ariaLabel={`Actions for ${name}`}
      align="end"
      openAt={openAt}
      // Quiet, like other icon buttons: a rounded warm tint (see-through, so it suits any deck colour).
      buttonClassName={`size-8 cursor-pointer justify-center rounded-[10px] text-current transition-[opacity,background-color] duration-150 hover:bg-[rgb(90_60_30/0.10)] hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ink motion-reduce:transition-none ${rest}`}
      openClassName="bg-[rgb(90_60_30/0.14)] opacity-100!"
    >
      {(close) =>
        items.map((it) => (
          <button
            key={it.label}
            type="button"
            role="menuitem"
            onClick={() => {
              // Return focus to the corner button so it comes back there after a dialog.
              close(true)
              it.run()
            }}
            className={menuItemClass}
          >
            {it.label}
          </button>
        ))
      }
    </Dropdown>
  )
}

const TOP = 'top'
const fieldLabel = 'text-sm font-bold text-neutral-700'

/** Rename / Move / Delete dialog for one box. `open` is separate so the content stays put while it fades out. */
export function ItemActionDialog({
  item,
  action,
  open,
  onClose,
}: {
  item: Item | null
  action: Exclude<Action, 'new-deck'>
  open: boolean
  onClose: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const isDeck = item?.kind === 'deck'
  const current = !item ? undefined : isDeck ? deckById(item.id) : folderById(item.id)
  const name = current?.name ?? ''
  const parent = !current ? undefined : 'cardCount' in current ? current.folderId : current.parentId
  const [newName, setNewName] = useState(name)
  const [dest, setDest] = useState(parent ?? TOP)
  const startColor = current && 'cardCount' in current ? colorOf(current) : 'ochre'
  const [color, setColor] = useState<DeckColor>(startColor)
  const bodyRef = useRef<HTMLDivElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)

  // Fresh values each time it opens; focus + select the name for Rename (runs after Modal's showModal).
  useEffect(() => {
    if (!open) return
    setNewName(name)
    setDest(parent ?? TOP)
    setColor(startColor)
    requestAnimationFrame(() => {
      if (action === 'rename') return // selected below, once the input shows the name
      if (action === 'move') bodyRef.current?.querySelector<HTMLElement>('button')?.focus()
      else submitRef.current?.focus()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Rename: select the whole name once it's actually in the input, so typing replaces it.
  const selected = useRef(false)
  useEffect(() => {
    if (!open) {
      selected.current = false
      return
    }
    if (action === 'rename' && !selected.current && inputRef.current?.value === name && name) {
      inputRef.current.select()
      selected.current = true
    }
  })

  if (!item) return null

  // A folder can't go inside itself or its own subfolders.
  const blocked = item.kind === 'folder' ? folderAndDescendants(item.id) : new Set<string>()
  const options: SelectOption<string>[] = [
    { value: TOP, label: 'None (top level)' },
    ...folders.filter((f) => !blocked.has(f.id)).map((f) => ({ value: f.id, label: folderPath(f.id).map((p) => p.name).join(' / ') })),
  ]

  const trimmed = newName.trim()
  const disabled = action === 'rename' ? !trimmed || (trimmed === name && color === startColor) : action === 'move' ? dest === (parent ?? TOP) : false

  function submit(e: FormEvent) {
    e.preventDefault()
    if (disabled || !item) return
    if (action === 'rename') {
      if (trimmed !== name) renameItem(item.kind, item.id, trimmed)
      if (isDeck && color !== startColor) setDeckColor(item.id, color)
    }
    if (action === 'move') moveItem(item.kind, item.id, dest === TOP ? undefined : dest)
    if (action === 'delete') (isDeck ? deleteDeck : deleteFolder)(item.id)
    onClose()
  }

  const kindWord = isDeck ? 'deck' : 'folder'
  const title = action === 'rename' ? (isDeck ? 'Edit deck' : 'Rename folder') : action === 'move' ? `Move ${kindWord}` : `Delete ${kindWord}`
  const verb = action === 'rename' ? 'Save' : action === 'move' ? 'Move' : 'Delete'

  let deleteText = ''
  if (action === 'delete') {
    if (isDeck) {
      const n = deckById(item.id)?.cardCount ?? 0
      deleteText = `“${name}” and its ${n} ${n === 1 ? 'card' : 'cards'} will be deleted. This can’t be undone.`
    } else {
      const inside = decksIn(item.id).length + foldersIn(item.id).length
      const where = parent ? folderById(parent)?.name : 'Decks'
      deleteText = inside
        ? `“${name}” will be deleted. What’s inside (${decksUnder(item.id).length} decks) moves up to ${where}.`
        : `“${name}” is empty and will be deleted.`
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={title} width="max-w-md">
      <form onSubmit={submit}>
        <div ref={bodyRef} className="flex flex-col gap-4 px-5 py-4 text-sm">
          {action === 'rename' && (
            <label className="flex flex-col gap-1.5">
              <span className={fieldLabel}>Name</span>
              <input
                ref={inputRef}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-11 inset border-0 px-3.5 text-base outline-none focus-visible:outline-2 focus-visible:outline-ink"
              />
            </label>
          )}
          {action === 'rename' && isDeck && <DeckColorPicker value={color} onChange={setColor} />}
          {action === 'move' && (
            <>
              <p className="text-neutral-700">
                Move <span className="font-medium text-neutral-900">{name}</span> to:
              </p>
              <Select label="Folder" value={dest} options={options} onChange={setDest} />
            </>
          )}
          {action === 'delete' && <p className="text-neutral-700">{deleteText}</p>}
        </div>
        <footer className="flex items-center justify-end gap-2 px-5 pt-3 pb-5">
          <button type="button" onClick={onClose} className="quiet h-11 px-4 text-[15px] font-bold">
            Cancel
          </button>
          <button ref={submitRef} type="submit" disabled={disabled} className={`key h-11 px-6 text-[15px] ${action === 'delete' ? 'key-danger' : 'key-primary'}`}>
            {verb}
          </button>
        </footer>
      </form>
    </Modal>
  )
}
