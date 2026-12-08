import { useState } from 'react'

// Subtle star toggle: light outline until hovered; filled when starred. Pops on starring.
export default function StarButton({
  starred,
  onToggle,
  inactive = false,
  className = '',
}: {
  starred: boolean
  onToggle: () => void
  /** On the card's hidden side: still drawn (it turns with the card) but not clickable, focusable or announced. */
  inactive?: boolean
  className?: string
}) {
  const [pop, setPop] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={starred}
      aria-hidden={inactive || undefined}
      tabIndex={inactive ? -1 : undefined}
      aria-label="Star card"
      title="Star (S)"
      onClick={() => {
        if (!starred) setPop(true)
        onToggle()
      }}
      className={`group flex size-9 items-center justify-center ${className} ${inactive ? 'pointer-events-none!' : ''}`}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        strokeWidth="1.5"
        strokeLinejoin="round"
        onAnimationEnd={() => setPop(false)}
        className={`transition-colors duration-150 group-active:scale-90 motion-reduce:animate-none ${
          starred ? 'fill-neutral-700 stroke-neutral-700' : 'fill-none stroke-neutral-300 group-hover:stroke-neutral-500'
        } ${pop ? 'animate-[star-pop_350ms_cubic-bezier(0.34,1.56,0.64,1)]' : ''}`}
      >
        <path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9z" />
      </svg>
    </button>
  )
}
