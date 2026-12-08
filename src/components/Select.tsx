import Dropdown, { keycapSurfaceClass, menuItemClass } from './Dropdown'

// A form select built on Dropdown: keycap trigger + ruled-list menu (see DESIGN.md).

export type SelectOption<T extends string> = { value: T; label: string; disabled?: boolean }

export default function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  placement = 'down',
}: {
  label: string
  value: T
  options: SelectOption<T>[]
  onChange: (value: T) => void
  placement?: 'down' | 'up'
}) {
  const current = options.find((o) => o.value === value) ?? options[0]
  return (
    <div className="flex h-full flex-col gap-1.5">
      <span aria-hidden="true" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
        {label}
      </span>
      <Dropdown
        label={current.label}
        ariaLabel={`${label}: ${current.label}`}
        // Grows with its text (long options wrap); stretches to match siblings in a grid row.
        buttonClassName={`${keycapSurfaceClass} min-h-8 py-1 text-left font-normal leading-snug`}
        placement={placement}
        block
      >
        {(close) =>
          options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="menuitemradio"
              aria-checked={o.value === value}
              aria-disabled={o.disabled || undefined}
              onClick={() => {
                if (o.disabled) return
                onChange(o.value)
                close(true)
              }}
              className={menuItemClass}
            >
              {o.label}
              <span className="text-xs text-neutral-600">{o.disabled ? 'Soon' : o.value === value ? '✓' : ''}</span>
            </button>
          ))
        }
      </Dropdown>
    </div>
  )
}
