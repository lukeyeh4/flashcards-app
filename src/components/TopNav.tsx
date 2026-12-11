import { NavLink } from 'react-router-dom'

// Top bar (DESIGN.md › Navigation): name and plain links (the current one sits in a recessed well).

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/decks', label: 'Decks' },
  { to: '/tests', label: 'Tests' },
  { to: '/stats', label: 'Stats' },
  { to: '/settings', label: 'Settings' },
]

export default function TopNav() {
  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 pt-5 pb-2 sm:px-6 md:px-10">
      <span className="text-[22px] font-extrabold tracking-tight">Flashcards</span>
      <nav aria-label="Main" className="-mx-1 flex gap-1 overflow-x-auto px-1 py-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `flex h-10 items-center whitespace-nowrap rounded-[11px] px-3 text-[15px] sm:px-4 ${isActive ? 'inset font-bold text-neutral-900' : 'font-medium text-neutral-600 hover:text-neutral-900'}`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
