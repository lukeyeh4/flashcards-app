import { NavLink } from 'react-router-dom'
import ClassSwitcher from './ClassSwitcher'

// Square, ruled navigation (see DESIGN.md › Sidebar). Vertical from md up; a compact top bar on phones.

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/decks', label: 'Decks' },
  { to: '/tests', label: 'Tests' },
  { to: '/stats', label: 'Stats' },
  { to: '/settings', label: 'Settings' },
]

export default function Sidebar() {
  return (
    <nav
      aria-label="Main"
      className="sidebar flex flex-col gap-3 border-b border-neutral-300 bg-neutral-50 px-4 py-3 md:w-60 md:flex-none md:gap-6 md:border-r md:border-b-0 md:py-6"
    >
      <ClassSwitcher />
      <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 md:mx-0 md:flex-col md:overflow-visible md:px-0">
        {links.map((l) => (
          <li key={l.to}>
            <NavLink
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex h-11 items-center whitespace-nowrap px-3 text-sm ${
                  isActive
                    ? // Selected: fill + 2px dark bar (left on desktop, bottom on phones).
                      'nav-active bg-neutral-100 font-semibold text-neutral-900 shadow-[inset_0_-2px_0_var(--color-neutral-800)] md:shadow-[inset_2px_0_0_var(--color-neutral-800)]'
                    : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                }`
              }
            >
              <span className="nav-label">{l.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
