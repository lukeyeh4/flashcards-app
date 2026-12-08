import DeckList from '../components/DeckList'
import { keycapPrimaryClass, keycapSurfaceClass } from '../components/Dropdown'

export default function Decks() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end gap-2">
        <h1 className="flex-1 text-3xl font-bold">Decks</h1>
        <button type="button" className={`${keycapSurfaceClass} inline-flex h-11 items-center px-4 active:translate-y-px active:border-b!`}>
          Import
        </button>
        <button type="button" className={`h-11 px-5 ${keycapPrimaryClass}`}>+ New deck</button>
      </header>
      <DeckList />
    </div>
  )
}
