import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

// Menu style: "ruled list" (see DESIGN.md). Rows are separated by hairlines.
export const menuItemClass =
  'flex w-full items-center justify-between gap-6 whitespace-nowrap border-b border-neutral-200 px-3 py-1.5 text-left text-[13px] font-normal text-neutral-800 outline-none last:border-b-0 hover:bg-neutral-50 focus-visible:bg-neutral-50 aria-disabled:cursor-default aria-disabled:text-neutral-500 aria-disabled:hover:bg-transparent'

/** Keycap look without a height, for triggers that grow with their text. */
export const keycapSurfaceClass = 'border border-b-2 border-neutral-300 bg-white px-2.5 text-sm font-medium hover:border-neutral-400'
/** Keycap trigger (see DESIGN.md). */
export const keycapClass = `h-8 ${keycapSurfaceClass}`
/** Dark keycap for a view's one primary action. */
export const keycapPrimaryClass =
  'inline-flex items-center justify-center border border-b-2 border-neutral-900 bg-neutral-800 px-3 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40'
/** Pressed look while the menu is open. `!` beats the base border/bg utilities. */
export const keycapOpenClass = 'border-b! border-neutral-400 bg-neutral-50!'

export const menuLabelClass =
  'border-b border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600'

/**
 * A button that opens a menu. Closes on outside click, Escape, Tab, or after
 * an item is chosen. Arrow keys move between items.
 *
 * The menu is a popover in the browser's top layer, so it floats over everything
 * (dialogs included) instead of being clipped or making its container scroll.
 * It is placed against the trigger and flips to the other side when it would run off-screen.
 */
export default function Dropdown({
  label,
  children,
  buttonClassName = keycapClass,
  openClassName = keycapOpenClass,
  placement = 'down',
  align = 'start',
  block = false,
  ariaLabel,
  openAt,
}: {
  label: ReactNode
  /** Preferred side: below (default) or above the trigger. Flips if there isn't room. */
  placement?: 'down' | 'up'
  /** Line the menu up with the trigger's left (default) or right edge, e.g. at the right of a page. */
  align?: 'start' | 'end'
  /** Fill the container's width; the menu is then at least as wide as the trigger. */
  block?: boolean
  /** Accessible name for the trigger when its visible text isn't enough. */
  ariaLabel?: string
  /** Look of the trigger button; defaults to the keycap style (see DESIGN.md). */
  buttonClassName?: string
  /** Extra classes on the trigger while its menu is open. */
  openClassName?: string
  /** Open the menu at a screen point instead of under the trigger (e.g. right-click). A new `key` reopens it. */
  openAt?: { x: number; y: number; key: number } | null
  /** Menu contents. Call `close` from an item's onClick; pass `true` to refocus the trigger (e.g. before opening a dialog). */
  children: (close: (returnFocus?: boolean) => void) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  /** Set while the menu is open at a point (context menu) rather than at the trigger. */
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null)
  useEffect(() => {
    if (!openAt) return
    setPoint({ x: openAt.x, y: openAt.y })
    setOpen(true)
  }, [openAt])
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const items = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? [])

  function close(returnFocus = true) {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus()
  }

  /** Put the menu next to the trigger (viewport coordinates), flipping/clamping to stay on screen. */
  function place() {
    const menu = menuRef.current
    const button = buttonRef.current
    if (!menu || !button) return
    const r = point ? new DOMRect(point.x, point.y, 0, 0) : button.getBoundingClientRect()
    if (block) menu.style.minWidth = `${r.width}px`
    const m = menu.getBoundingClientRect()
    const gap = 4
    const roomBelow = window.innerHeight - r.bottom - gap
    const roomAbove = r.top - gap
    const up = placement === 'up' ? roomAbove >= m.height || roomAbove > roomBelow : roomBelow < m.height && roomAbove > roomBelow
    const top = up ? r.top - gap - m.height : r.bottom + gap
    const left = align === 'end' && !point ? r.right - m.width : r.left
    menu.style.top = `${Math.max(gap, top)}px`
    menu.style.left = `${Math.min(Math.max(gap, left), window.innerWidth - m.width - gap)}px`
    menu.dataset.side = up ? 'up' : 'down'
  }

  // Show/hide the popover before paint so it never flashes in the wrong place.
  useLayoutEffect(() => {
    const menu = menuRef.current
    if (!menu) return
    if (open) {
      if (!menu.matches(':popover-open')) menu.showPopover()
      place()
    } else if (menu.matches(':popover-open')) {
      menu.hidePopover()
    }
  })

  useEffect(() => {
    if (!open) return
    items()[0]?.focus()
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    // Follow the trigger if anything scrolls or the window resizes.
    const follow = () => place()
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('scroll', follow, true)
    window.addEventListener('resize', follow)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', follow, true)
      window.removeEventListener('resize', follow)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function onMenuKeyDown(e: KeyboardEvent) {
    const list = items()
    const i = list.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'Escape') close()
    else if (e.key === 'Tab') close(false)
    else if (e.key === 'ArrowDown') list[(i + 1) % list.length]?.focus()
    else if (e.key === 'ArrowUp') list[(i - 1 + list.length) % list.length]?.focus()
    else return
    // Handled here: don't let page-level shortcuts (e.g. Esc to exit) see it too.
    e.stopPropagation()
    if (e.key !== 'Tab') e.preventDefault()
  }

  return (
    <div ref={rootRef} className={`relative ${block ? 'flex w-full flex-1 flex-col' : 'inline-block'}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          setPoint(null)
          setOpen((o) => !o)
        }}
        className={`inline-flex items-center ${block ? 'w-full flex-1' : ''} ${buttonClassName} ${open ? openClassName : ''}`}
      >
        {label}
      </button>
      {/* Top-layer popover (closed = display:none, which also hides it from focus and screen readers).
          It fades and slides 4px away from the trigger; display/overlay transition discretely so it can animate out. */}
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        popover="manual"
        data-side={placement}
        onKeyDown={onMenuKeyDown}
        className={`fixed inset-auto m-0 w-max overflow-visible border border-neutral-300 bg-white p-0 text-neutral-900 opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-150 ease-out data-[side=down]:-translate-y-1 data-[side=up]:translate-y-1 open:translate-y-0! open:opacity-100 starting:open:opacity-0 data-[side=down]:starting:open:-translate-y-1! data-[side=up]:starting:open:translate-y-1! motion-reduce:transition-none ${
          block ? '' : 'min-w-64'
        }`}
      >
        {children((returnFocus = false) => close(returnFocus))}
      </div>
    </div>
  )
}
