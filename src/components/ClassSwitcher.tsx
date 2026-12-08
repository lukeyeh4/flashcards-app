import { currentClass } from '../data/sample'

// Wireframe only: will open a menu to switch or add classes.
export default function ClassSwitcher() {
  return (
    <button
      type="button"
      className="mb-4 flex w-full items-center gap-2.5 rounded-xl border border-neutral-300 bg-white p-2.5 text-left hover:bg-neutral-50"
    >
      <span className="flex size-9 flex-none items-center justify-center rounded-lg bg-neutral-300 text-xs font-bold text-neutral-700">
        {currentClass.short}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">Class</span>
        <span className="truncate font-bold">{currentClass.name}</span>
      </span>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-600">
        <path d="M8 9l4-4 4 4M8 15l4 4 4-4" />
      </svg>
    </button>
  )
}
