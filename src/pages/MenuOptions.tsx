import { keycapClass, keycapOpenClass } from '../components/Dropdown'
import { useSampleFonts } from './ButtonOptions'

// Temporary page for picking the dropdown menu style. Menus are shown open
// (static previews, hover works) under a keycap button in its pressed state.

type Variant = {
  name: string
  note: string
  panel: string
  label: string
  item: string
  /** Extra classes on the current (checked) item. */
  current?: string
  meta: string
  divider: string
}

const variants: Variant[] = [
  {
    name: 'M0 · Previous',
    note: '12px corners, soft blurred shadow, rounded hover rows.',
    panel: 'rounded-xl border border-neutral-300 bg-white p-1.5 shadow-lg',
    label: 'px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-neutral-600',
    item: 'rounded-md px-3 py-2 text-sm hover:bg-neutral-100',
    meta: 'text-xs text-neutral-600',
    divider: 'my-1.5 border-t border-neutral-200',
  },
  {
    name: 'M1 · Keycap panel',
    note: 'Matches the button: 3px corners, 2px bottom edge, no blur. Square hover rows.',
    panel: 'rounded-[3px] border border-b-2 border-neutral-300 bg-white p-1',
    label: 'px-2.5 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-neutral-600',
    item: 'rounded-[2px] px-2.5 py-1.5 text-sm hover:bg-neutral-100',
    meta: 'text-xs text-neutral-600',
    divider: 'my-1 border-t border-neutral-200',
  },
  {
    name: 'M2 · Hard offset shadow',
    note: 'Square, light border, flat 3px gray offset shadow instead of a blur.',
    panel: 'border border-neutral-300 bg-white p-1 shadow-[3px_3px_0_#d4d4d4]',
    label: 'px-2.5 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-neutral-600',
    item: 'px-2.5 py-1.5 text-sm hover:bg-neutral-100',
    meta: 'text-xs text-neutral-600',
    divider: 'my-1 border-t border-neutral-200',
  },
  {
    name: 'M3 · Mono accents, inverted hover',
    note: 'IBM Plex Mono for the label and counts. Hovered row turns black.',
    panel: 'rounded-[3px] border border-b-2 border-neutral-300 bg-white p-1',
    label: "px-2.5 pb-1 pt-2 font-['IBM_Plex_Mono',ui-monospace,monospace] text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-600",
    item: 'group rounded-[2px] px-2.5 py-1.5 text-sm hover:bg-neutral-900 hover:text-white',
    meta: "font-['IBM_Plex_Mono',ui-monospace,monospace] text-[11px] text-neutral-600 group-hover:text-neutral-300",
    divider: 'my-1 border-t border-neutral-200',
  },
  {
    name: 'M4 · Ruled list (chosen, in use)',
    note: 'Dense rows separated by hairlines, like a ledger. Square.',
    panel: 'border border-neutral-300 bg-white',
    label: 'border-b border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600',
    item: 'border-b border-neutral-200 px-3 py-1.5 text-[13px] last:border-b-0 hover:bg-neutral-50',
    meta: 'text-xs text-neutral-600',
    divider: 'hidden',
  },
  {
    name: 'M5 · Keycap selection',
    note: 'Keycap panel; the current item is drawn as a pressed key.',
    panel: 'rounded-[3px] border border-b-2 border-neutral-300 bg-white p-1',
    label: 'px-2.5 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-neutral-600',
    item: 'rounded-[3px] border border-transparent px-2.5 py-1.5 text-sm hover:bg-neutral-100',
    current: 'border-neutral-300! border-b-2! bg-white!',
    meta: 'text-xs text-neutral-600',
    divider: 'my-1 border-t border-neutral-200',
  },
]

const decks = [
  { name: 'Colonial America', meta: '✓', current: true },
  { name: 'Revolution & Constitution', meta: '5 cards' },
  { name: 'Civil War & Reconstruction', meta: '5 cards' },
  { name: 'Gilded Age', meta: '4 cards' },
]

function MenuPreview({ v }: { v: Variant }) {
  const row = 'flex w-full items-center justify-between gap-6 whitespace-nowrap text-left text-neutral-800'
  return (
    <div className={`w-max min-w-64 ${v.panel}`}>
      <div className={v.label}>Switch deck</div>
      {decks.map((d) => (
        <button key={d.name} type="button" className={`${row} ${v.item} ${d.current ? v.current ?? '' : ''}`}>
          {d.name}
          <span className={v.meta}>{d.meta}</span>
        </button>
      ))}
      <div className={v.divider} />
      <button type="button" className={`${row} ${v.item}`}>+ Create custom study session</button>
    </div>
  )
}

export default function MenuOptions() {
  useSampleFonts()
  return (
    <div className="min-h-screen bg-neutral-50 px-8 py-10 text-neutral-900">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold">Dropdown menu options</h1>
          <p className="mt-1 text-sm text-neutral-600">Shown open under the keycap button. Hover rows to see their hover state.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {variants.map((v) => (
            <section key={v.name} className="flex flex-col rounded-xl border border-neutral-300 bg-white">
              <div className="border-b border-neutral-200 px-5 py-3">
                <h2 className="text-sm font-semibold">{v.name}</h2>
                <p className="text-sm text-neutral-600">{v.note}</p>
              </div>
              <div className="flex min-h-80 flex-1 flex-col items-start gap-1 rounded-b-xl bg-neutral-50 px-6 py-4">
                <span className={`inline-flex items-center ${keycapClass} ${keycapOpenClass}`}>Colonial America</span>
                <MenuPreview v={v} />
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
