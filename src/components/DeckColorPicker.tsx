import { deckColors, deckPaint, type DeckColor } from '../data/deckColors'

// Row of deck colours, each drawn as a tiny card stack (New deck, Rename). See DESIGN.md › Deck stack.
export default function DeckColorPicker({ value, onChange }: { value: DeckColor; onChange: (c: DeckColor) => void }) {
  return (
    <div role="radiogroup" aria-labelledby="deck-colour" className="flex flex-col gap-3">
      <span id="deck-colour" className="text-sm font-bold text-neutral-700">Colour</span>
      <div className="flex flex-wrap gap-3.5">
        {deckColors.map((c) => {
          const p = deckPaint[c]
          const on = c === value
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={c[0].toUpperCase() + c.slice(1)}
              onClick={() => onChange(c)}
              className={`mb-2 h-11 w-14 rounded-[9px] outline-offset-4 ${on ? 'outline-3 outline-ink' : ''}`}
              style={{
                background: `linear-gradient(170deg, ${p.face}, ${p.low})`,
                boxShadow: `0 3px 0 -1px ${p.low}, 0 4px 0 -1px ${p.edge}, 0 7px 0 -2px ${p.low}, 0 8px 0 -2px ${p.edge}, 0 10px 14px rgb(60 40 15 / 0.18)`,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
