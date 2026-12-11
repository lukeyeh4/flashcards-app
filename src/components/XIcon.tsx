// The one X used across the app (close buttons, Missed, Quit). Never use the ✕/× characters.
export function XIcon({ size = 14 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

/** Quiet close button for dialog headers and full-screen pages. */
export function CloseButton({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="quiet size-10 flex-none"
    >
      <XIcon />
    </button>
  )
}
