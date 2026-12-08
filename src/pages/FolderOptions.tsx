import { useState } from 'react'
import DeckGrid, { type FolderStyle } from '../components/DeckGrid'
import Segmented from '../components/Segmented'
import { decksIn, foldersIn, useDataVersion } from '../data/sample'

// Temporary page for picking how folders look next to decks. Shows both folders and
// some loose decks together (a preview mix; real top level only has folders today).

const styles: { value: FolderStyle; label: string; note: string }[] = [
  { value: 'stack', label: 'Current', note: 'Stacked offset edge + folder icon. Same white box as decks.' },
  { value: 'tab', label: 'A · Tab', note: 'A square tab on the top-left edge, like a paper folder, and a light grey fill.' },
  { value: 'shaded', label: 'B · Shaded', note: 'Filled grey box (white contents strip) against white deck boxes. No extra edges.' },
  { value: 'rows', label: 'C · Rows', note: 'Folders as a compact ruled list above the deck boxes. Separated by layout, not decoration.' },
]

export default function FolderOptions() {
  useDataVersion()
  const [style, setStyle] = useState<FolderStyle>('tab')
  const current = styles.find((s) => s.value === style)!
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3">
        <Segmented label="Folder style" value={style} onChange={setStyle} options={styles.map(({ value, label }) => ({ value, label }))} />
        <p className="text-sm text-neutral-600">{current.note}</p>
      </div>
      <h1 className="text-3xl font-bold">Decks</h1>
      <div className="flex flex-col gap-4">
        <DeckGrid folders={foldersIn()} decks={decksIn('period-4-6')} folderStyle={style} onNewDeckIn={() => {}} />
      </div>
    </div>
  )
}
