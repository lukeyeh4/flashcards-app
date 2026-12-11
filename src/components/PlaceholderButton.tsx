// A button whose action isn't built yet (Don't know, I was right). Same look as a quiet button,
// so the layout can be judged; clicking does nothing. Search for PlaceholderButton to wire them up.
export default function PlaceholderButton({ label, className = '' }: { label: string; className?: string }) {
  return (
    <button type="button" data-placeholder title="Coming soon" onClick={() => {}} className={`quiet h-11 px-3 text-[15px] font-bold ${className}`}>
      {label}
    </button>
  )
}
