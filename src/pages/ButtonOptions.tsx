import { useEffect } from 'react'
import Dropdown, { menuItemClass } from '../components/Dropdown'

// Temporary page for picking the study heading's button style.
// Round 2: variations on "B · Compact outline". Each uses the real Dropdown.

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=Inter:wght@500;600&family=Instrument+Serif&family=Space+Grotesk:wght@500;600&display=swap'

/** Loads the sample fonts for this page only. */
export function useSampleFonts() {
  useEffect(() => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = FONTS_URL
    document.head.appendChild(link)
    return () => link.remove()
  }, [])
}

type Option = {
  name: string
  note: string
  /** Trigger classes, shared by both buttons unless `method` is set. */
  button: string
  method?: string
  open: string
  gap?: string
}

const options: Option[] = [
  {
    name: 'B · Compact outline',
    note: 'System font, semibold 14px. Light border, 4px corners.',
    button: 'h-8 rounded border border-neutral-200 px-2.5 text-sm hover:border-neutral-400',
    open: 'border-neutral-400',
  },
  {
    name: 'B1 · Mono, square',
    note: 'IBM Plex Mono, uppercase 12px with wide tracking. Square corners.',
    button:
      "h-8 border border-neutral-300 px-3 font-['IBM_Plex_Mono',ui-monospace,monospace] text-xs font-medium uppercase tracking-[0.08em] hover:border-neutral-900",
    open: 'border-neutral-900',
  },
  {
    name: 'B2 · Hairline, sharp hover',
    note: 'Inter 13px. 2px corners; border turns black on hover/open.',
    button: "h-8 rounded-[2px] border border-neutral-300 px-2.5 font-['Inter',sans-serif] text-[13px] font-medium hover:border-neutral-900",
    open: 'border-neutral-900',
  },
  {
    name: 'B3 · Offset shadow',
    note: 'Square, black 1px border with a hard 2px drop shadow. Presses in when open.',
    button:
      "h-8 border border-neutral-900 bg-white px-2.5 font-['Space_Grotesk',sans-serif] text-sm font-semibold shadow-[2px_2px_0_#171717] transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[3px_3px_0_#171717]",
    open: 'translate-x-[2px] translate-y-[2px] shadow-none hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none',
  },
  {
    name: 'B4 · Keycap (chosen, in use)',
    note: 'Square-ish, thicker bottom edge like a keyboard key.',
    button: 'h-8 rounded-[3px] border border-b-2 border-neutral-300 bg-white px-2.5 text-sm font-medium hover:border-neutral-400',
    open: 'border-b! border-neutral-400 bg-neutral-50!',
  },
  {
    name: 'B5 · Dashed',
    note: 'Space Grotesk. Dashed outline that turns solid on hover/open.',
    button: "h-8 border border-dashed border-neutral-400 px-2.5 font-['Space_Grotesk',sans-serif] text-sm font-medium hover:border-solid hover:border-neutral-700",
    open: 'border-solid border-neutral-700',
  },
  {
    name: 'B6 · Serif label',
    note: 'Instrument Serif 18px (editorial). Square, light border.',
    button: "h-8 border border-neutral-200 px-2.5 font-['Instrument_Serif',serif] text-lg font-normal leading-none hover:border-neutral-500",
    open: 'border-neutral-500',
  },
  {
    name: 'B7 · Joined, square',
    note: 'Compact outline, square corners, the two buttons share one border.',
    button: 'h-8 border border-neutral-300 px-2.5 text-sm hover:bg-neutral-100',
    method: '-ml-px h-8 border border-neutral-300 px-2.5 text-sm hover:bg-neutral-100',
    open: 'bg-neutral-100',
    gap: 'gap-0',
  },
]

function SampleMenu({ close, items }: { close: () => void; items: string[] }) {
  return (
    <>
      {items.map((i) => (
        <button key={i} type="button" role="menuitem" onClick={() => close()} className={menuItemClass}>
          {i}
        </button>
      ))}
    </>
  )
}

export default function ButtonOptions() {
  useSampleFonts()
  return (
    <div className="min-h-screen bg-neutral-50 px-8 py-10 text-neutral-900">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold">Heading button options · round 2</h1>
          <p className="mt-1 text-sm text-neutral-600">Variations on the compact outline. Click any button to try its menu.</p>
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
                <Dropdown label="Colonial America" buttonClassName={o.button} openClassName={o.open}>
                  {(close) => <SampleMenu close={close} items={['Colonial America', 'Revolution & Constitution', 'Gilded Age']} />}
                </Dropdown>
                <Dropdown label="Flashcards" buttonClassName={o.method ?? o.button} openClassName={o.open}>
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
