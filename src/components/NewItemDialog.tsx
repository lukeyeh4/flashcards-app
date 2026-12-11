import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import DeckColorPicker from './DeckColorPicker'
import Modal from './Modal'
import Select, { type SelectOption } from './Select'
import { addDeck, addFolder, decks, folderPath, folders } from '../data/sample'
import { deckColors, type DeckColor } from '../data/deckColors'

// "+ New deck" / "New folder": a name and where it goes, then open it.

const TOP = 'top'

const copy = {
  deck: { title: 'New deck', where: 'Folder', example: 'e.g. Spanish verbs', create: 'Create' },
  folder: { title: 'New folder', where: 'Inside', example: 'e.g. Semester 1', create: 'Create' },
}

export default function NewItemDialog({
  kind,
  open,
  onClose,
  folderId,
}: {
  kind: 'deck' | 'folder'
  open: boolean
  onClose: () => void
  /** Where it goes by default: the folder being viewed. */
  folderId?: string
}) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [folder, setFolder] = useState(folderId ?? TOP)
  const [color, setColor] = useState<DeckColor>('ochre')
  const text = copy[kind]

  // Fresh form each time it opens. This effect runs after Modal's showModal (child effects run first), so focus sticks.
  useEffect(() => {
    if (!open) return
    setName('')
    setFolder(folderId ?? TOP)
    // A different colour from the last deck made, so neighbours differ.
    setColor(deckColors[decks.length % deckColors.length])
    inputRef.current?.focus()
  }, [open, folderId])

  // Folders shown with their full path, e.g. "Period 1–3 / Early".
  const options: SelectOption<string>[] = [
    { value: TOP, label: 'None (top level)' },
    ...folders.map((f) => ({ value: f.id, label: folderPath(f.id).map((p) => p.name).join(' / ') })),
  ]
  const trimmed = name.trim()

  function create(e: FormEvent) {
    e.preventDefault()
    if (!trimmed) return
    const parent = folder === TOP ? undefined : folder
    const path = kind === 'deck' ? `/decks/${addDeck(trimmed, parent, color).id}` : `/decks/folder/${addFolder(trimmed, parent).id}`
    onClose()
    navigate(path)
  }

  return (
    <Modal open={open} onClose={onClose} title={text.title} width="max-w-md">
      <form onSubmit={create}>
        <div className="flex flex-col gap-5 px-5 py-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-sm font-bold text-neutral-700">Name</span>
            <input
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={text.example}
              className="h-11 inset border-0 px-3.5 text-base outline-none focus-visible:outline-2 focus-visible:outline-ink"
            />
          </label>
          {kind === 'deck' && <DeckColorPicker value={color} onChange={setColor} />}
          <Select label={text.where} value={folder} options={options} onChange={setFolder} />
        </div>
        <footer className="flex items-center justify-end gap-2 px-5 pt-3 pb-5">
          <button type="button" onClick={onClose} className="quiet h-11 px-4 text-[15px] font-bold">
            Cancel
          </button>
          <button type="submit" disabled={!trimmed} className="key key-primary h-11 px-6 text-[15px]">
            {text.create}
          </button>
        </footer>
      </form>
    </Modal>
  )
}
