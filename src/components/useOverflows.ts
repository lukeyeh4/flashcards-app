import { useLayoutEffect, useState, type RefObject } from 'react'

/** True while the element's content is taller than the element (clamped or scrolling text), so a fade can show. */
export function useOverflows(ref: RefObject<HTMLElement | null>): boolean {
  const [over, setOver] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setOver(el.scrollHeight > el.clientHeight + 1)
    check()
    // Re-check when the box or its content changes size (resize, edited text, fonts loading).
    const ro = new ResizeObserver(check)
    ro.observe(el)
    for (const child of el.children) ro.observe(child)
    return () => ro.disconnect()
  })
  return over
}
