import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { keycapClass, keycapPrimaryClass } from './Dropdown'
import Modal from './Modal'
import Select, { type SelectOption } from './Select'
import { addDeck, addFolder, folderPath, folders } from '../data/sample'

// "+ New deck" / "New folder": a name and where it goes, then open it. Wireframe: lasts until reload.

const TOP = 'top'

const copy = {
  deck: { title: 'New deck', where: 'Folder', example: 'e.g. Progressive Era', create: 'Create deck' },
  folder: { title: 'New folder', where: 'Inside', example: 'e.g. Period 7 · 1890–1945', create: 'Create folder' },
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
  const text = copy[kind]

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
    const parent = folder === TOP ? undefined : folder
    const path = kind === 'deck' ? `/decks/${addDeck(trimmed, parent).id}` : `/decks/folder/${addFolder(trimmed, parent).id}`
    onClose()
    navigate(path)
  }

  return (
    <Modal open={open} onClose={onClose} title={text.title} width="max-w-md">
      <form onSubmit={create}>
        <div className="flex flex-col gap-4 px-5 py-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Name</span>
            <input
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={text.example}
              className="h-11 border border-neutral-300 px-3 text-base outline-none focus:border-neutral-500"
            />
          </label>
          <Select label={text.where} value={folder} options={options} onChange={setFolder} />
        </div>
        <footer className="flex items-center justify-end gap-2 border-t border-neutral-300 bg-neutral-50 px-5 py-3">
          <button type="button" onClick={onClose} className={`inline-flex items-center ${keycapClass}`}>
            Cancel
          </button>
          <button type="submit" disabled={!trimmed} className={`h-8 ${keycapPrimaryClass}`}>
            {text.create}
          </button>
        </footer>
      </form>
    </Modal>
  )
}
