import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { keycapClass, keycapPrimaryClass } from './Dropdown'
import Modal from './Modal'
import Select, { type SelectOption } from './Select'
import { addDeck, folderPath, folders } from '../data/sample'

// "+ New deck": name + folder, then open the new (empty) deck. Wireframe: decks last until reload.

const TOP = 'top'

export default function NewDeckDialog({ open, onClose, folderId }: { open: boolean; onClose: () => void; folderId?: string }) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [folder, setFolder] = useState(folderId ?? TOP)

  // Fresh form each time it opens. This effect runs after Modal's showModal (child effects run first), so focus sticks.
  useEffect(() => {
    if (!open) return
    setName('')
    setFolder(folderId ?? TOP)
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
    const deck = addDeck(trimmed, folder === TOP ? undefined : folder)
    onClose()
    navigate(`/decks/${deck.id}`)
  }

  return (
    <Modal open={open} onClose={onClose} title="New deck" width="max-w-md">
      <form onSubmit={create}>
        <div className="flex flex-col gap-4 px-5 py-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Name</span>
            <input
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Progressive Era"
              className="h-11 border border-neutral-300 px-3 text-base outline-none focus:border-neutral-500"
            />
          </label>
          <Select label="Folder" value={folder} options={options} onChange={setFolder} />
        </div>
        <footer className="flex items-center justify-end gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
          <button type="button" onClick={onClose} className={`inline-flex items-center ${keycapClass}`}>
            Cancel
          </button>
          <button type="submit" disabled={!trimmed} className={`h-8 ${keycapPrimaryClass}`}>
            Create deck
          </button>
        </footer>
      </form>
    </Modal>
  )
}
