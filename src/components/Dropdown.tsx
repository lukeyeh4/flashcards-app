import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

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
}: {
  label: ReactNode
  /** Open below (default) or above the trigger, e.g. near the bottom of a dialog. */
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
  /** Menu contents. Call `close` from an item's onClick; pass `true` to refocus the trigger (e.g. before opening a dialog). */
  children: (close: (returnFocus?: boolean) => void) => ReactNode
}) {
  const [open, setOpen] = useState(false)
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

  useEffect(() => {
    if (!open) return
    items()[0]?.focus()
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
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
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center ${block ? 'w-full flex-1' : ''} ${buttonClassName} ${open ? openClassName : ''}`}
      >
        {label}
      </button>
      {/* Always mounted so it can animate out; `invisible` hides it from clicks, focus and screen readers. */}
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        onKeyDown={onMenuKeyDown}
        className={`absolute ${align === 'end' ? 'right-0' : 'left-0'} z-10 w-max border border-neutral-300 bg-white duration-150 ease-out motion-reduce:transition-none ${
          placement === 'up' ? 'bottom-full mb-1' : 'top-full mt-1'
        } ${block ? 'min-w-full' : 'min-w-64'} ${
          // Visibility flips instantly on open (so items can take focus) and only at the end on close.
          // Closed, the menu sits 4px toward the trigger so it slides away from it on open.
          open
            ? 'visible translate-y-0 opacity-100 transition-[opacity,translate]'
            : `invisible opacity-0 transition-[opacity,translate,visibility] ${placement === 'up' ? 'translate-y-1' : '-translate-y-1'}`
        }`}
      >
        {children((returnFocus = false) => close(returnFocus))}
      </div>
    </div>
  )
}
