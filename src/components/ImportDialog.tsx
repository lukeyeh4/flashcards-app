import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { addCards, addDeck, decks, folderPath, folders, type Deck } from '../data/sample'
import { deckColors, type DeckColor } from '../data/deckColors'
import { parseCards, separatorNames, type Separator } from '../data/importCards'
import { findDate } from '../data/dates'
import DeckColorPicker from './DeckColorPicker'
import { keycapClass, keycapPrimaryClass } from './Dropdown'
import Modal from './Modal'
import Segmented from './Segmented'
import Select, { type SelectOption } from './Select'
import Switch from './Switch'

// Import cards: paste text or choose/drop a file (.txt .csv .tsv .json, Anki plain-text export).
// Live preview, separator auto-detected (overridable), optional side swap. Makes a new deck
// (name, folder, colour) or, with `intoDeck`, adds to that deck.

const TOP = 'top'
const PREVIEW_ROWS = 5
const label = 'text-sm font-bold text-neutral-700'

export default function ImportDialog({
  open,
  onClose,
  folderId,
  intoDeck,
}: {
  open: boolean
  onClose: () => void
  /** New deck's default folder: the one being viewed. */
  folderId?: string
  /** Add to this deck instead of making a new one. */
  intoDeck?: Deck
}) {
  const navigate = useNavigate()
  const textRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [fileName, setFileName] = useState('')
  const [separator, setSeparator] = useState<Separator | 'auto'>('auto')
  const [swap, setSwap] = useState(false)
  /** Fill in dates found in the card text (when there's no date column). */
  const [findDates, setFindDates] = useState(true)
  const [name, setName] = useState('')
  const [folder, setFolder] = useState(folderId ?? TOP)
  const [color, setColor] = useState<DeckColor>('ochre')
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  // Fresh form each time it opens (runs after Modal's showModal, so focus sticks).
  useEffect(() => {
    if (!open) return
    setText('')
    setFileName('')
    setSeparator('auto')
    setSwap(false)
    setFindDates(true)
    setName('')
    setFolder(folderId ?? TOP)
    // Same default as New deck: a different colour from the last deck made.
    setColor(deckColors[decks.length % deckColors.length])
    setError('')
    textRef.current?.focus()
  }, [open, folderId])

  const result = useMemo(() => parseCards(text, separator), [text, separator])
  const sided = swap ? result.cards.map((c) => ({ ...c, front: c.back, back: c.front, frontHtml: c.backHtml, backHtml: c.frontHtml })) : result.cards
  // Find dates: a date column wins; otherwise the first date written in the term, then the definition (for Timeline).
  const cards = findDates ? sided.map((c) => (c.date ? c : { ...c, date: findDate(c.front) ?? findDate(c.back) })) : sided
  const dated = cards.filter((c) => c.date).length
  const styled = cards.filter((c) => c.frontHtml || c.backHtml).length
  const trimmedName = name.trim()
  const ready = cards.length > 0 && (intoDeck !== undefined || trimmedName !== '')

  async function load(file: File) {
    setError('')
    if (/\.(apkg|colpkg)$/i.test(file.name)) {
      setError('Anki packages (.apkg) can’t be read yet. In Anki, use File › Export › Notes in Plain Text, then import that file.')
      return
    }
    if (file.size > 5_000_000) {
      setError('That file is over 5 MB. Split it into smaller files.')
      return
    }
    setText(await file.text())
    setFileName(file.name)
    // Name the deck after the file unless one was typed.
    if (!intoDeck && !name.trim()) {
      const base = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim()
      setName(base.charAt(0).toUpperCase() + base.slice(1))
    }
  }

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // choosing the same file again still fires
    if (file) load(file)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) load(file)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!ready) return
    // Formatting (bold, lists…) goes through the card editor's schema, which keeps only what cards support.
    let toAdd = cards
    if (styled > 0) {
      const { importedHtml } = await import('../data/richImport')
      const safe = (html?: string) => (html ? importedHtml(html) : undefined)
      toAdd = cards.map((c) => ({ ...c, frontHtml: safe(c.frontHtml), backHtml: safe(c.backHtml) }))
    }
    const deck = intoDeck ?? addDeck(trimmedName, folder === TOP ? undefined : folder, color)
    addCards(deck.id, toAdd)
    onClose()
    navigate(`/decks/${deck.id}`)
  }

  const folderOptions: SelectOption<string>[] = [
    { value: TOP, label: 'None' },
    ...folders.map((f) => ({ value: f.id, label: folderPath(f.id).map((p) => p.name).join(' / ') })),
  ]

  return (
    <Modal open={open} onClose={onClose} title={intoDeck ? `Import into ${intoDeck.name}` : 'Import cards'} width="max-w-2xl">
      <form onSubmit={submit}>
        <div className="flex flex-col gap-4 px-5 py-4">
          {/* Paste box; also a drop target for files. */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <span className={label}>Cards</span>
              <span className="flex min-w-0 items-center gap-2">
                {fileName && <span className="truncate text-xs text-neutral-600">{fileName}</span>}
                <button type="button" onClick={() => fileRef.current?.click()} className={`inline-flex flex-none items-center ${keycapClass}`}>
                  Choose file…
                </button>
                <input ref={fileRef} type="file" accept=".txt,.csv,.tsv,.json,.apkg,.colpkg,text/plain,text/csv,application/json" onChange={onFile} className="hidden" />
              </span>
            </div>
            <textarea
              ref={textRef}
              aria-label="Cards to import"
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                setError('')
              }}
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              spellCheck={false}
              placeholder={'Jamestown\tFirst permanent English settlement\nMayflower Compact\tAgreement for self-government\t1620'}
              className={`inset h-36 resize-y px-3.5 py-2.5 font-mono text-sm leading-relaxed outline-none focus-visible:outline-2 focus-visible:outline-ink ${
                dragging ? 'outline-2 outline-dashed outline-ink' : ''
              }`}
            />
            {error && (
              <p role="alert" className="text-sm text-missed">
                {error}
              </p>
            )}
          </div>

          {text.trim() && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Segmented
                  label="Separator"
                  value={separator}
                  onChange={setSeparator}
                  options={[
                    { value: 'auto', label: separator === 'auto' ? `Auto · ${separatorNames[result.format]}` : 'Auto' },
                    { value: 'tab', label: 'Tab' },
                    { value: 'comma', label: 'Comma' },
                    { value: 'semicolon', label: 'Semicolon' },
                    { value: 'dash', label: 'Dash' },
                  ]}
                />
                <div className="flex items-center gap-5">
                  <label className="flex items-center gap-2 text-sm" title="Takes the first year or date written in each card, for Timeline questions">
                    Find dates
                    <Switch label="Find dates" checked={findDates} onChange={setFindDates} />
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    Swap sides
                    <Switch label="Swap sides" checked={swap} onChange={setSwap} />
                  </label>
                </div>
              </div>

              {/* Preview: first few cards, term | definition. */}
              <div className="inset overflow-hidden">
                <div className="flex items-center justify-between px-4 pt-2.5 pb-1">
                  <span className={label}>
                    {cards.length} {cards.length === 1 ? 'card' : 'cards'}
                    {dated > 0 && <span className="font-semibold text-neutral-600"> · {dated === cards.length ? 'all' : dated} with dates</span>}
                    {styled > 0 && <span className="font-semibold text-neutral-600"> · {styled === cards.length ? 'all' : styled} formatted</span>}
                  </span>
                  {result.skipped > 0 && (
                    <span className="text-xs text-neutral-600">
                      {result.skipped} {result.skipped === 1 ? 'line' : 'lines'} skipped
                    </span>
                  )}
                </div>
                {cards.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-neutral-600">No cards found. Try another separator.</p>
                ) : (
                  <ol className="text-sm">
                    {cards.slice(0, PREVIEW_ROWS).map((c, i) => (
                      <li key={i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-1.5">
                        <span className="truncate font-medium" title={c.front}>{c.front}</span>
                        <span className="flex min-w-0 gap-3">
                          <span className="min-w-0 flex-1 truncate text-neutral-700" title={c.back}>{c.back}</span>
                          {c.date && <span className="flex-none font-semibold text-neutral-600 tabular-nums">{c.date}</span>}
                        </span>
                      </li>
                    ))}
                    {cards.length > PREVIEW_ROWS && <li className="px-4 py-2 text-xs text-neutral-600">and {cards.length - PREVIEW_ROWS} more</li>}
                  </ol>
                )}
              </div>
            </>
          )}

          {!intoDeck && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className={label}>Deck name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Progressive Era"
                  className="h-11 inset border-0 px-3.5 text-base outline-none focus-visible:outline-2 focus-visible:outline-ink"
                />
              </label>
              <Select label="Folder" value={folder} options={folderOptions} onChange={setFolder} />
            </div>
          )}
          {!intoDeck && <DeckColorPicker value={color} onChange={setColor} />}
        </div>
        <footer className="flex items-center justify-end gap-2 px-5 pt-3 pb-5">
          <button type="button" onClick={onClose} className="quiet h-10 px-4 text-[15px] font-bold">
            Cancel
          </button>
          <button type="submit" disabled={!ready} className={`h-10 ${keycapPrimaryClass}`}>
            {cards.length ? `Import ${cards.length} ${cards.length === 1 ? 'card' : 'cards'}` : 'Import'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}
