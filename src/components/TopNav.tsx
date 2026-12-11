import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'

// Top bar (DESIGN.md › Navigation): name, plain links (the current one sits in a recessed well),
// and search. Searching from any page shows results on Home (/?q=…).

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/decks', label: 'Decks' },
  { to: '/tests', label: 'Tests' },
  { to: '/stats', label: 'Stats' },
  { to: '/settings', label: 'Settings' },
]

export default function TopNav() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const q = params.get('q') ?? ''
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
      <label className="inset ml-auto flex h-11 w-full items-center gap-2 px-3.5 text-neutral-600 focus-within:outline-2 focus-within:outline-ink sm:w-60">
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <span className="sr-only">Search decks and cards</span>
        <input
          type="search"
          value={q}
          onChange={(e) => {
            const v = e.target.value
            navigate(v ? `/?q=${encodeURIComponent(v)}` : '/', { replace: pathname === '/' })
          }}
          placeholder="Search"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-neutral-900 outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
      </label>
    </header>
  )
}
