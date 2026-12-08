import { currentClass } from '../data/sample'
import Dropdown, { keycapSurfaceClass, menuItemClass } from './Dropdown'

// Class switcher at the top of the sidebar: keycap trigger + ruled menu (switching/adding classes comes later).
export default function ClassSwitcher() {
  // Wrapper keeps the block-width Dropdown from stretching in the sidebar's flex column.
  return (
    <div>
      <Dropdown
        block
        ariaLabel={`Class: ${currentClass.name}`}
        label={<span className="truncate">{currentClass.name}</span>}
        buttonClassName={`${keycapSurfaceClass} min-h-11 min-w-0 font-semibold`}
      >
        {(close) => (
          <>
            <button type="button" role="menuitem" onClick={() => close(true)} className={menuItemClass}>
              {currentClass.name} <span className="text-xs text-neutral-600">✓</span>
            </button>
            <span role="menuitem" aria-disabled="true" className={menuItemClass}>
              + Add class <span className="text-xs">Soon</span>
            </span>
          </>
        )}
      </Dropdown>
    </div>
  )
}
