import DeckGrid from '../components/DeckGrid'
import { btnPrimary, btnSecondary } from '../components/ui'

export default function Decks() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="flex-1 text-3xl font-bold">Decks</h1>
        <button type="button" className={btnSecondary}>Import</button>
        <button type="button" className={btnPrimary}>+ New deck</button>
      </header>
      <DeckGrid />
    </div>
  )
}
