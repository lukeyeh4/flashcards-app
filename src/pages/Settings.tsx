import { btnSecondary } from '../components/ui'
import { FlashcardSettingsFields } from '../components/FlashcardSettingsDialog'
import { defaultFlashcardSettings, useFlashcardSettings } from '../settings/flashcardSettings'

const tabs = ['Appearance', 'Study', 'Tests', 'Shortcuts', 'Data & backup']

const themes = [
  { name: 'Light', swatch: 'bg-neutral-100 border border-neutral-300' },
  { name: 'Dark', swatch: 'bg-neutral-700' },
  { name: 'Match system', swatch: 'bg-[linear-gradient(90deg,#f5f5f5_50%,#404040_50%)]' },
]

const toggles = [
  { label: 'Compact mode', help: 'Tighter spacing in lists and decks', on: false },
  { label: 'Show progress bar while studying', help: 'Top of the study screen', on: true },
  { label: 'Show keyboard hints', help: 'Shortcut labels on buttons', on: true },
]

export default function Settings() {
  const { settings, update } = useFlashcardSettings()
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Settings</h1>

      <div role="tablist" className="flex flex-wrap gap-1 border-b border-neutral-300">
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={i === 0}
            className={`h-11 px-4 text-sm ${i === 0 ? 'border-b-2 border-neutral-900 font-semibold' : 'text-neutral-600'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-8 xl:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-7">
          <section className="flex flex-col gap-3">
            <h2 className="font-semibold">Theme</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
              {themes.map((t, i) => (
                <button
                  key={t.name}
                  type="button"
                  aria-pressed={i === 0}
                  className={`flex flex-col gap-2 rounded-xl bg-white p-2.5 text-sm ${
                    i === 0 ? 'border-2 border-neutral-900 font-semibold' : 'border border-neutral-300'
                  }`}
                >
                  <div className={`h-16 rounded-md ${t.swatch}`} />
                  {t.name}
                </button>
              ))}
              <button type="button" className="flex flex-col gap-2 rounded-xl border border-dashed border-neutral-400 bg-white p-2.5 text-sm text-neutral-600">
                <div className="flex h-16 items-center justify-center rounded-md border border-dashed border-neutral-400">+</div>
                Custom theme
              </button>
            </div>
          </section>

          <section className="flex flex-col gap-3.5">
            <h2 className="font-semibold">Text</h2>
            <div className="flex flex-wrap gap-4">
              <label className="flex min-w-52 flex-1 flex-col gap-1.5 text-sm font-semibold">
                Interface font
                <select className="h-11 rounded-lg border border-neutral-300 bg-white px-2.5 font-normal"><option>Inter</option></select>
              </label>
              <label className="flex min-w-52 flex-1 flex-col gap-1.5 text-sm font-semibold">
                Card font
                <select className="h-11 rounded-lg border border-neutral-300 bg-white px-2.5 font-normal"><option>Same as interface</option></select>
              </label>
            </div>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Card text size
              <input type="range" min={12} max={48} defaultValue={28} className="max-w-md" />
            </label>
          </section>

          <section aria-labelledby="settings-flashcards" className="flex flex-col">
            <div className="mb-2 flex items-center justify-between">
              <h2 id="settings-flashcards" className="font-semibold">Flashcards</h2>
              <button type="button" onClick={() => update(defaultFlashcardSettings)} className="h-8 px-2 text-sm text-neutral-700 hover:bg-neutral-100">
                Reset
              </button>
            </div>
            {/* Same settings as the study page's cog. */}
            <FlashcardSettingsFields settings={settings} onChange={update} inset={false} />
          </section>

          <section className="flex flex-col">
            <h2 className="mb-2 font-semibold">Layout</h2>
            {toggles.map((t) => (
              <label key={t.label} className="flex items-center justify-between gap-4 border-b border-neutral-200 py-3.5">
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{t.label}</span>
                  <span className="text-sm text-neutral-600">{t.help}</span>
                </span>
                <input type="checkbox" defaultChecked={t.on} className="size-5" />
              </label>
            ))}
          </section>
        </div>

        <aside className="flex flex-col gap-2.5 xl:w-72 xl:flex-none">
          <span className="text-sm font-semibold">Preview</span>
          <div className="flex flex-col gap-3 rounded-2xl border border-neutral-300 bg-neutral-50 p-5">
            <div className="h-1.5 rounded bg-neutral-200"><div className="h-1.5 w-2/5 rounded bg-neutral-500" /></div>
            <div className="flex min-h-40 items-center justify-center rounded-xl border border-neutral-300 bg-white text-2xl font-semibold">
              Jamestown
            </div>
            <div className="flex gap-2">
              <div className="h-9 flex-1 rounded-lg border border-neutral-300 bg-white" />
              <div className="h-9 flex-1 rounded-lg bg-neutral-800" />
            </div>
          </div>
          <button type="button" className={`${btnSecondary} h-10`}>Reset to defaults</button>
        </aside>
      </div>
    </div>
  )
}
