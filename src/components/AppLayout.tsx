import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { decks, folderPath } from '../data/sample'
import TopNav from './TopNav'

/** How deep a page sits: top-level pages are 1; each folder and then a deck go one level further. */
function depth(pathname: string): number {
  const folder = pathname.match(/^\/decks\/folder\/([^/]+)/)
  if (folder) return 1 + folderPath(folder[1]).length
  const deck = pathname.match(/^\/decks\/([^/]+)/)
  if (deck) return 2 + folderPath(decks.find((d) => d.id === deck[1])?.folderId).length
  return 1
}

type Direction = 'forward' | 'back' | 'across' | 'none'

/** Page transitions (see DESIGN.md › Motion): deeper pages slide in from the right, shallower from the left,
 *  top-level pages fade. Entrance only; the old page is replaced at once. */
function usePageDirection(pathname: string): Direction {
  const [state, setState] = useState<{ path: string; dir: Direction }>({ path: pathname, dir: 'none' })
  if (state.path !== pathname) {
    const from = depth(state.path)
    const to = depth(pathname)
    setState({ path: pathname, dir: to > from ? 'forward' : to < from ? 'back' : 'across' })
  }
  return state.path === pathname ? state.dir : 'none'
}

const pageAnimation: Record<Direction, string> = {
  forward: 'animate-[page-forward_240ms_ease-out]',
  back: 'animate-[page-back_240ms_ease-out]',
  across: 'animate-[page-across_180ms_ease-out]',
  none: '',
}

export default function AppLayout() {
  const { pathname } = useLocation()
  const dir = usePageDirection(pathname)
  return (
    <div className="flex min-h-screen flex-col text-neutral-900">
      <TopNav />
      <main className="mx-auto w-full max-w-[1080px] min-w-0 flex-1 overflow-x-clip px-6 pt-7 pb-20 md:px-10">
        <div key={pathname} className={`${pageAnimation[dir]} motion-reduce:animate-none`}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
