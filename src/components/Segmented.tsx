// Joined square segments (see DESIGN.md › Segmented filter). One is always selected.
export default function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  /** Accessible name for the group. */
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="inset flex gap-1 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-8 whitespace-nowrap rounded-[9px] px-3 text-sm font-bold ${
            value === o.value ? 'bg-linear-to-b from-white to-neutral-100 text-neutral-900 shadow-[0_2px_0_var(--n-key-edge),0_3px_6px_rgb(60_40_15/0.15)]' : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
