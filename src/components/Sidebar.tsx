import { NavLink } from 'react-router-dom'
import ClassSwitcher from './ClassSwitcher'
import { tags } from '../data/sample'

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
      className="flex flex-col gap-1 border-b border-neutral-300 bg-neutral-100 px-4 py-6 md:w-60 md:flex-none md:border-r md:border-b-0"
    >
      <ClassSwitcher />
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.end}
          className={({ isActive }) =>
            `rounded-md px-3 py-2.5 text-sm ${
              isActive ? 'bg-neutral-200 font-semibold text-neutral-900' : 'text-neutral-700 hover:bg-neutral-200/60'
            }`
          }
        >
          {l.label}
        </NavLink>
      ))}
      <div className="mt-5 px-3 text-xs font-semibold uppercase tracking-wide text-neutral-600">Tags</div>
      {tags.map((t) => (
        <button key={t} type="button" className="px-3 py-2 text-left text-sm text-neutral-700 hover:text-neutral-900">
          # {t}
        </button>
      ))}
    </nav>
  )
}
