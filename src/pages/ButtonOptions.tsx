import Dropdown, { menuItemClass } from '../components/Dropdown'

// Temporary page for picking the study heading's button style.
// Each option uses the real Dropdown, so menus open and close as they would in the app.

type Option = {
  name: string
  note: string
  deck: string
  method: string
  open?: string
  gap?: string
}

const options: Option[] = [
  {
    name: 'A · Outline (current)',
    note: '1px gray border, 6px corners, 44px tall.',
    deck: 'h-11 rounded-md border border-neutral-300 px-3 hover:bg-neutral-100',
    method: 'h-11 rounded-md border border-neutral-300 px-3 hover:bg-neutral-100',
    open: 'bg-neutral-100',
  },
  {
    name: 'B · Compact outline',
    note: 'Same idea, smaller: lighter border, 4px corners, 32px tall, smaller text.',
    deck: 'h-8 rounded border border-neutral-200 px-2.5 text-sm hover:border-neutral-400',
    method: 'h-8 rounded border border-neutral-200 px-2.5 text-sm hover:border-neutral-400',
    open: 'border-neutral-400',
  },
  {
    name: 'C · Soft fill',
    note: 'No border; light gray fill that darkens on hover.',
    deck: 'h-10 rounded-md bg-neutral-100 px-3 hover:bg-neutral-200',
    method: 'h-10 rounded-md bg-neutral-100 px-3 hover:bg-neutral-200',
    open: 'bg-neutral-200',
  },
  {
    name: 'D · Ghost',
    note: 'Looks like plain text until hovered; quietest option.',
    deck: 'h-10 rounded-md border border-transparent px-3 hover:border-neutral-300 hover:bg-white',
    method: 'h-10 rounded-md border border-transparent px-3 hover:border-neutral-300 hover:bg-white',
    open: 'border-neutral-300 bg-white',
  },
  {
    name: 'E · Segmented',
    note: 'The two buttons joined into one outlined bar.',
    deck: 'h-10 rounded-l-md border border-neutral-300 px-3 hover:bg-neutral-100',
    method: '-ml-px h-10 rounded-r-md border border-neutral-300 px-3 hover:bg-neutral-100',
    open: 'bg-neutral-100',
    gap: 'gap-0',
  },
  {
    name: 'F · Sharp square',
    note: 'Square corners, slightly darker border.',
    deck: 'h-10 border border-neutral-400 px-3 hover:bg-neutral-100',
    method: 'h-10 border border-neutral-400 px-3 hover:bg-neutral-100',
    open: 'bg-neutral-100',
  },
]

function SampleMenu({ close, items }: { close: () => void; items: string[] }) {
  return (
    <>
      {items.map((i) => (
        <button key={i} type="button" role="menuitem" onClick={close} className={menuItemClass}>
          {i}
        </button>
      ))}
    </>
  )
}

export default function ButtonOptions() {
  return (
    <div className="min-h-screen bg-neutral-50 px-8 py-10 text-neutral-900">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold">Heading button options</h1>
          <p className="mt-1 text-sm text-neutral-600">Click any button to try its menu.</p>
        </div>
        {options.map((o) => (
          <section key={o.name} className="rounded-xl border border-neutral-300 bg-white">
            <div className="border-b border-neutral-200 px-5 py-3">
              <h2 className="text-sm font-semibold">{o.name}</h2>
              <p className="text-sm text-neutral-600">{o.note}</p>
            </div>
            {/* Mock of the study page header and the top of the card, for context. */}
            <div className="rounded-b-xl bg-neutral-50">
              <div className={`flex items-center border-b border-neutral-300 bg-white px-6 py-3 font-semibold ${o.gap ?? 'gap-2'}`}>
                <Dropdown label="Colonial America" buttonClassName={o.deck} openClassName={o.open}>
                  {(close) => <SampleMenu close={close} items={['Colonial America', 'Revolution & Constitution', 'Gilded Age']} />}
                </Dropdown>
                <Dropdown label="Flashcards" buttonClassName={o.method} openClassName={o.open}>
                  {(close) => <SampleMenu close={close} items={['Flashcards', 'Practice test']} />}
                </Dropdown>
              </div>
              <div className="flex justify-center px-6 pt-6">
                <div className="h-16 w-full max-w-md rounded-t-2xl border border-b-0 border-neutral-300 bg-white" />
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
