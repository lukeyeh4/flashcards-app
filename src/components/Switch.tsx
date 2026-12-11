// On/off switch: a recessed track with a raised knob (DESIGN.md › Controls). The knob springs across with the same overshoot as icon buttons.
export default function Switch({ checked, onChange, label }: { checked: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`inset relative h-7 w-12 flex-none rounded-full! transition-colors duration-150 motion-reduce:transition-none ${
        checked ? 'bg-ink!' : ''
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-[3px] left-[3px] size-[22px] rounded-full bg-linear-to-b from-white to-neutral-100 shadow-[0_2px_0_var(--n-key-edge),0_3px_6px_rgb(60_40_15/0.25)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  )
}
