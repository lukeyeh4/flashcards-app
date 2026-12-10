import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DeckGrid from '../components/DeckGrid'
import { keycapPrimaryClass, keycapSurfaceClass } from '../components/Dropdown'
import ImportDialog from '../components/ImportDialog'
import NewItemDialog from '../components/NewItemDialog'
import SearchField from '../components/SearchField'
import { decksIn, decksUnder, folderById, folderPath, foldersIn, useDataVersion, type Folder } from '../data/sample'

// Decks page and folder pages (/decks/folder/:id): folders, then decks, as boxes. Search looks inside the current folder.

/** Every folder below `parentId`, at any depth. */
function foldersUnder(parentId?: string): Folder[] {
  return foldersIn(parentId).flatMap((f) => [f, ...foldersUnder(f.id)])
}

export default function Decks() {
  const folderId = useParams().folderId
  // Keyed by folder so the search clears when you move between folders.
  return <DecksView key={folderId ?? 'top'} folderId={folderId} />
}

function DecksView({ folderId }: { folderId?: string }) {
  useDataVersion() // re-render after renames, moves, deletes
  const folder = folderById(folderId)
  const [query, setQuery] = useState('')
  /** The "new" dialog: its kind is kept while it fades out. */
  const [newKind, setNewKind] = useState<'deck' | 'folder'>('deck')
  const [newOpen, setNewOpen] = useState(false)
  /** Where the new item goes: this folder, or another via a folder box's "New deck here…". */
  const [newIn, setNewIn] = useState<string | undefined>(folderId)
  const [importOpen, setImportOpen] = useState(false)
  const startNew = (kind: 'deck' | 'folder', inFolder = folder?.id) => {
    setNewKind(kind)
    setNewIn(inFolder)
    setNewOpen(true)
  }
  const q = query.trim().toLowerCase()

  const shownFolders = q ? foldersUnder(folder?.id).filter((f) => f.name.toLowerCase().includes(q)) : foldersIn(folder?.id)
  const shownDecks = q ? decksUnder(folder?.id).filter((d) => d.name.toLowerCase().includes(q)) : decksIn(folder?.id)
  /** While searching, say where each result lives (relative to this page). */
  const where = (parent?: string) => (parent && parent !== folder?.id ? folderById(parent)?.name : undefined)

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end gap-2">
        <div className="min-w-60 flex-1 basis-full sm:basis-0">
          {folder && (
            <nav aria-label="Breadcrumb" className="mb-2 text-sm text-neutral-600">
              <Link to="/decks" className="hover:text-neutral-900">Decks</Link> /
              {folderPath(folder.parentId).map((f) => (
                <span key={f.id}>
                  {' '}
                  <Link to={`/decks/folder/${f.id}`} className="hover:text-neutral-900">{f.name}</Link> /
                </span>
              ))}
            </nav>
          )}
          <h1 className="text-3xl font-bold">{folder?.name ?? 'Decks'}</h1>
        </div>
        <button type="button" onClick={() => setImportOpen(true)} className={`${keycapSurfaceClass} inline-flex h-11 items-center px-4 active:translate-y-px active:border-b!`}>
          Import
        </button>
        <button type="button" onClick={() => startNew('folder')} className={`${keycapSurfaceClass} inline-flex h-11 items-center px-4 active:translate-y-px active:border-b!`}>
          New folder
        </button>
        <button type="button" onClick={() => startNew('deck')} className={`h-11 px-5 ${keycapPrimaryClass}`}>
          + New deck
        </button>
      </header>

      <div className="flex flex-col gap-4">
        <SearchField label={folder ? `Search ${folder.name}` : 'Search decks'} value={query} onChange={setQuery} className="w-full sm:w-72" />
        {shownFolders.length + shownDecks.length === 0 ? (
          <p className="text-sm text-neutral-600">{q ? `No decks or folders match “${query.trim()}”.` : 'This folder is empty. Add a deck or a folder above.'}</p>
        ) : (
          <DeckGrid
            folders={shownFolders}
            decks={shownDecks}
            context={q ? (item) => where('cardCount' in item ? item.folderId : item.parentId) : undefined}
            onNewDeckIn={(id) => startNew('deck', id)}
          />
        )}
      </div>

      <NewItemDialog kind={newKind} open={newOpen} onClose={() => setNewOpen(false)} folderId={newIn} />
      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} folderId={folder?.id} />
    </div>
  )
}
