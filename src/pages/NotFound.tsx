import { Link } from 'react-router-dom'

// A page, deck or folder that doesn't exist (deleted, or an old link).
export default function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <div className="flex flex-col items-start gap-6">
      <h1 className="text-[40px] leading-tight font-extrabold tracking-[-0.025em]">Not found</h1>
      <p className="text-lg text-neutral-700">This {what} doesn’t exist. It may have been deleted.</p>
      <Link to="/decks" className="key key-primary h-12 px-6 text-base">Go to decks</Link>
    </div>
  )
}
