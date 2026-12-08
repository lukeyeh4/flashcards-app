import { Link } from 'react-router-dom'
import { btnSecondary } from '../components/ui'

export default function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-8 text-center text-neutral-600">
        <p>This screen hasn't been wireframed yet.</p>
        <Link to="/" className={btnSecondary}>Back to Home</Link>
      </div>
    </div>
  )
}
