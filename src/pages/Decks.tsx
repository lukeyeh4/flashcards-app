import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Dropdown, { menuItemClass } from '../components/Dropdown'
import ImportDialog from '../components/ImportDialog'
import NewItemDialog from '../components/NewItemDialog'
import StackGrid from '../components/Stacks'
import { decksIn, folderById, folderPath, foldersIn, useDataVersion } from '../data/sample'

// Decks page and folder pages (/decks/folder/:id): folders, then decks, as one grid of stacks.
// One "+ New" key holds New deck / New folder / Import. Search is in the top bar. See DESIGN.md › Decks.

export default function Decks() {
  const folderId = useParams().folderId
  return <DecksView key={folderId ?? 'top'} folderId={folderId} />
}

function DecksView({ folderId }: { folderId?: string }) {
  useDataVersion() // re-render after renames, moves, deletes
  const folder = folderById(folderId)
  /** The "new" dialog: its kind is kept while it fades out. */
  const [newKind, setNewKind] = useState<'deck' | 'folder'>('deck')
  const [newOpen, setNewOpen] = useState(false)
  /** Where the new item goes: this folder, or another via a folder's "New deck here…". */
  const [newIn, setNewIn] = useState<string | undefined>(folderId)
  const [importOpen, setImportOpen] = useState(false)
  const startNew = (kind: 'deck' | 'folder', inFolder = folder?.id) => {
    setNewKind(kind)
    setNewIn(inFolder)
    setNewOpen(true)
  }
  const shownFolders = foldersIn(folder?.id)
  const shownDecks = decksIn(folder?.id)
  const menu = [
    { label: 'New deck', run: () => startNew('deck') },
    { label: 'New folder', run: () => startNew('folder') },
    { label: 'Import cards…', run: () => setImportOpen(true) },
  ]

  return (
    <div className="flex flex-col gap-9">
      <header className="flex flex-wrap items-end gap-4">
        <div className="min-w-60 flex-1">
          {folder && (
            <nav aria-label="Breadcrumb" className="mb-1.5 text-[15px] font-semibold text-neutral-600">
              <Link to="/decks" className="hover:text-neutral-900">Decks</Link>
              {folderPath(folder.parentId).map((f) => (
                <span key={f.id}>
                  {' / '}
                  <Link to={`/decks/folder/${f.id}`} className="hover:text-neutral-900">{f.name}</Link>
                </span>
              ))}
            </nav>
          )}
          <h1 className="text-[40px] leading-tight font-extrabold tracking-[-0.025em] [overflow-wrap:anywhere]">{folder?.name ?? 'Decks'}</h1>
        </div>
        {folder && shownDecks.length + shownFolders.length > 0 && (
          <Link to={`/decks/folder/${folder.id}/study`} className="key h-12 px-5 text-[15px]">Study folder</Link>
        )}
        <Dropdown label="+ New" align="end" buttonClassName="key key-primary h-12 px-6 text-[15px]">
          {(close) =>
            menu.map((m) => (
              <button
                key={m.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  close(true)
                  m.run()
                }}
                className={menuItemClass}
              >
                {m.label}
              </button>
            ))
          }
        </Dropdown>
      </header>

      {shownFolders.length + shownDecks.length === 0 ? (
        <p className="text-lg text-neutral-700">{folder ? 'This folder is empty.' : 'No decks yet. Make one with + New, or import a list of cards.'}</p>
      ) : (
        <StackGrid folders={shownFolders} decks={shownDecks} onNewDeckIn={(id) => startNew('deck', id)} />
      )}

      <NewItemDialog kind={newKind} open={newOpen} onClose={() => setNewOpen(false)} folderId={newIn} />
      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} folderId={folder?.id} />
    </div>
  )
}
