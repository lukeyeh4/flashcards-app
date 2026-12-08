import Modal from './Modal'
import Segmented from './Segmented'
import Switch from './Switch'
import type { FlashcardSettings } from '../settings/flashcardSettings'

// Flashcard-only settings. Changes apply immediately.

/** The four setting rows; shared by the study page's dialog and the Settings page. */
export function FlashcardSettingsFields({
  settings,
  onChange,
  inset = true,
}: {
  settings: FlashcardSettings
  onChange: (patch: Partial<FlashcardSettings>) => void
  /** Horizontal padding for rows (dialog); off on the Settings page. */
  inset?: boolean
}) {
  const row = `flex min-h-12 items-center justify-between gap-4 border-b border-neutral-200 py-2 text-sm ${inset ? 'px-5 last:border-b-0' : ''}`
  return (
    <div>
      <div className={row}>
        <span>Front</span>
        <Segmented
          label="Front"
          value={settings.front}
          onChange={(front) => onChange({ front })}
          options={[
            { value: 'term', label: 'Term' },
            { value: 'definition', label: 'Definition' },
          ]}
        />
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
    </div>
  )
}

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
      <FlashcardSettingsFields settings={settings} onChange={onChange} />
    </Modal>
  )
}
