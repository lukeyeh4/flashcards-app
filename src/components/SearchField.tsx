import { XIcon } from './XIcon'

// Square 32px search input with a magnifier (deck page, Decks page).
export default function SearchField({
  label,
  value,
  onChange,
  className = 'w-full sm:w-64',
}: {
  /** Used as the accessible name and the placeholder. */
  label: string
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <label className={`flex h-8 items-center gap-2 border border-neutral-300 bg-white px-2 text-sm focus-within:border-neutral-500 ${className}`}>
      <span className="sr-only">{label}</span>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-500">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </svg>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} className="min-w-0 flex-1 outline-none [&::-webkit-search-cancel-button]:appearance-none" />
      {/* Our own clear button (the browser's is hidden): one X icon everywhere. */}
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="-mr-1 flex size-6 flex-none items-center justify-center text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900">
          <XIcon size={12} />
        </button>
      )}
    </label>
  )
}
