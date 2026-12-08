import Modal from './Modal'
import Switch from './Switch'
import type { Front } from './CustomSessionDialog'

// Flashcard-only settings. Changes apply immediately.

export type FlashcardSettings = { front: Front; shuffle: boolean; repeatMissed: boolean; animate: boolean }

const row = 'flex min-h-12 items-center justify-between gap-4 border-b border-neutral-200 px-5 py-2 text-sm last:border-b-0'

export default function FlashcardSettingsDialog({
  open,
  onClose,
  settings,
  onChange,
}: {
  open: boolean
  onClose: () => void
  settings: FlashcardSettings
  onChange: (patch: Partial<FlashcardSettings>) => void
}) {
  return (
    <Modal open={open} onClose={onClose} title="Flashcard settings" width="max-w-sm">
      <div className={row}>
        <span id="fs-front">Front</span>
        <div role="group" aria-labelledby="fs-front" className="flex">
          {(['term', 'definition'] as const).map((f, i) => (
            <button
              key={f}
              type="button"
              aria-pressed={settings.front === f}
              onClick={() => onChange({ front: f })}
              className={`h-8 border border-neutral-300 px-3 text-xs ${i > 0 ? '-ml-px' : ''} ${
                settings.front === f ? 'relative z-[1] border-b-2 border-neutral-400 bg-neutral-100 font-semibold' : 'text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {f === 'term' ? 'Term' : 'Definition'}
            </button>
          ))}
        </div>
      </div>
      <div className={row}>
        <span>Shuffle</span>
        <Switch label="Shuffle" checked={settings.shuffle} onChange={(shuffle) => onChange({ shuffle })} />
      </div>
      <div className={row}>
        <span>Repeat missed</span>
        <Switch label="Repeat missed" checked={settings.repeatMissed} onChange={(repeatMissed) => onChange({ repeatMissed })} />
      </div>
      <div className={row}>
        <span>Flip animation</span>
        <Switch label="Flip animation" checked={settings.animate} onChange={(animate) => onChange({ animate })} />
      </div>
    </Modal>
  )
}
