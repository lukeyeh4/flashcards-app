import { Link, useParams } from 'react-router-dom'
import { btnPrimary, btnSecondary } from '../components/ui'
import { deckById, decks } from '../data/sample'

const cardTypes = ['Basic', 'Reversible', 'Cloze', 'Multiple choice']
const toolbar = ['B', 'I', 'U', 'List', 'Code', 'Image', 'Audio']

function RichField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <div className="rounded-lg border border-neutral-300">
        <div className="flex flex-wrap gap-1 rounded-t-lg border-b border-neutral-200 bg-neutral-50 p-1.5">
          {toolbar.map((t) => (
            <button key={t} type="button" className="h-8 min-w-9 rounded px-2 text-sm hover:bg-neutral-200">
              {t}
            </button>
          ))}
        </div>
        <div className="min-h-30 p-4" contentEditable suppressContentEditableWarning aria-label={label}>
          {value}
        </div>
      </div>
    </div>
  )
}

export default function CardEditor() {
  const deck = deckById(useParams().deckId)
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <header className="flex flex-wrap items-center gap-3 border-b border-neutral-300 px-8 py-4">
        <Link to={`/decks/${deck.id}`} className={`${btnSecondary} h-10`}>← Back to deck</Link>
        <h1 className="min-w-52 flex-1 text-xl font-semibold">Add card · {deck.name}</h1>
        <span className="text-sm text-neutral-600">Saved automatically</span>
        <Link to={`/decks/${deck.id}`} className={`${btnSecondary} h-10`}>Save</Link>
        <button type="button" className={`${btnPrimary} h-10`}>Save &amp; add another</button>
      </header>

      <div className="flex flex-1 flex-col gap-8 px-8 py-7 lg:flex-row">
        <section className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="flex flex-wrap gap-4">
            <label className="flex min-w-52 flex-1 flex-col gap-1.5 text-sm font-semibold">
              Deck
              <select defaultValue={deck.id} className="h-11 rounded-lg border border-neutral-300 bg-white px-2.5 font-normal">
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </label>
            <div className="flex flex-[2] flex-col gap-1.5">
              <span className="text-sm font-semibold">Card type</span>
              <div className="flex flex-wrap gap-1.5">
                {cardTypes.map((t, i) => (
                  <button
                    key={t}
                    type="button"
                    className={i === 0 ? `${btnPrimary} px-3.5` : `${btnSecondary} px-3.5`}
                    aria-pressed={i === 0}
                  >
                    {t}
                  </button>
                ))}
                <button type="button" className={`${btnSecondary} border-dashed px-3.5 text-neutral-600`}>
                  Custom template…
                </button>
              </div>
            </div>
          </div>

          <RichField label="Front" value="Mayflower Compact" />
          <RichField label="Back" value="1620 agreement for self-government at Plymouth" />

          <div className="flex flex-wrap gap-4">
            <label className="flex min-w-72 flex-[2] flex-col gap-1.5 text-sm font-semibold">
              Notes / hint (optional)
              <textarea rows={2} className="resize-y rounded-lg border border-neutral-300 p-2.5 font-normal" />
            </label>
            <label className="flex min-w-52 flex-1 flex-col gap-1.5 text-sm font-semibold">
              Tags
              <input placeholder="Add tags, comma separated" className="h-11 rounded-lg border border-neutral-300 px-2.5 font-normal" />
            </label>
          </div>
        </section>

        <aside className="flex flex-col gap-3 lg:w-80 lg:flex-none">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Live preview</span>
            <div className="flex gap-1">
              <button type="button" className={`${btnPrimary} h-8 px-2.5 text-xs`}>Front</button>
              <button type="button" className={`${btnSecondary} h-8 px-2.5 text-xs`}>Back</button>
            </div>
          </div>
          <div className="flex min-h-56 items-center justify-center rounded-2xl border border-neutral-300 bg-neutral-50 p-6 text-center text-2xl font-semibold">
            Mayflower Compact
          </div>
          <div className="rounded-xl border border-dashed border-neutral-400 p-3.5 text-sm leading-relaxed text-neutral-600">
            <div className="mb-1 font-semibold text-neutral-700">Shortcuts</div>
            Ctrl+Enter: save &amp; add another
            <br />
            Ctrl+Shift+C: cloze deletion
            <br />
            Tab: next field
          </div>
        </aside>
      </div>
    </div>
  )
}
