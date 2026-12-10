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
    <div role="group" aria-label={label} className="segmented flex">
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-8 whitespace-nowrap border border-neutral-300 px-3 text-xs ${i > 0 ? '-ml-px' : ''} ${
            value === o.value ? 'seg-on relative z-[1] border-b-2 border-neutral-400 bg-neutral-100 font-semibold' : 'text-neutral-700 hover:bg-neutral-50'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
