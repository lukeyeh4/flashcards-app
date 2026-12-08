// Square on/off switch. The knob springs across with the same overshoot as icon buttons.
export default function Switch({ checked, onChange, label }: { checked: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 flex-none border transition-colors duration-150 motion-reduce:transition-none ${
        checked ? 'border-neutral-900 bg-neutral-800' : 'border-neutral-300 bg-neutral-100 hover:border-neutral-400'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-[2px] left-[2px] size-3.5 border transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
          checked ? 'translate-x-4 border-white bg-white' : 'border-neutral-300 bg-white'
        }`}
      />
    </button>
  )
}
