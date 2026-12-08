import { useState } from 'react'
import type { TreeNode } from '../data/sample'

// Collapsible deck → subcategory tree with tri-state checkboxes.
// Selection is stored as a set of leaf ids; parents derive their state from leaves.

export function leafIds(n: TreeNode): string[] {
  return n.children.length ? n.children.flatMap(leafIds) : [n.id]
}

/** Card ids of every selected leaf in the tree. */
export function selectedCardIds(nodes: TreeNode[], selected: Set<string>): string[] {
  return nodes.flatMap((n) => (n.children.length ? selectedCardIds(n.children, selected) : selected.has(n.id) ? n.cardIds : []))
}

function matches(n: TreeNode, q: string): boolean {
  return n.name.toLowerCase().includes(q) || n.children.some((c) => matches(c, q))
}

export default function DeckTreePicker({
  nodes,
  selected,
  onChange,
  countCards,
  initiallyExpanded = [],
}: {
  nodes: TreeNode[]
  selected: Set<string>
  onChange: (next: Set<string>) => void
  /** How many of these cards count under the current include filter. */
  countCards: (cardIds: string[]) => number
  initiallyExpanded?: string[]
}) {
  const [expanded, setExpanded] = useState(() => new Set(initiallyExpanded))
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  function toggleExpanded(id: string) {
    const next = new Set(expanded)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setExpanded(next)
  }

  function toggleNode(n: TreeNode) {
    const leaves = leafIds(n)
    const allOn = leaves.every((id) => selected.has(id))
    const next = new Set(selected)
    for (const id of leaves) {
      if (allOn) next.delete(id)
      else next.add(id)
    }
    onChange(next)
  }

  function renderNode(n: TreeNode, depth: number) {
    if (q && !matches(n, q)) return null
    const leaves = leafIds(n)
    const on = leaves.filter((id) => selected.has(id)).length
    const hasChildren = n.children.length > 0
    // While searching, open everything so matches are visible.
    const isOpen = hasChildren && (q !== '' || expanded.has(n.id))
    const count = countCards(n.cardIds)
    return (
      <li key={n.id}>
        <div
          className={`flex items-center gap-2 border-b border-neutral-200 py-1.5 pr-1 text-sm ${count === 0 ? 'text-neutral-500' : ''}`}
          style={{ paddingLeft: depth * 20 }}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={() => toggleExpanded(n.id)}
              aria-expanded={isOpen}
              aria-label={`${n.name} sections`}
              className="flex size-5 flex-none items-center justify-center text-neutral-600 hover:bg-neutral-100"
            >
              <svg
                aria-hidden="true"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className={`transition-transform duration-150 motion-reduce:transition-none ${isOpen ? 'rotate-90' : ''}`}
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          ) : (
            <span className="size-5 flex-none" />
          )}
          <label className="flex flex-1 cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              className="size-4"
              checked={on === leaves.length}
              ref={(el) => {
                if (el) el.indeterminate = on > 0 && on < leaves.length
              }}
              onChange={() => toggleNode(n)}
            />
            <span className={`flex-1 ${depth === 0 ? 'font-medium' : ''}`}>{n.name}</span>
          </label>
          <span className="w-8 text-right text-xs tabular-nums text-neutral-600">{count}</span>
        </div>
        {isOpen && <ul>{n.children.map((c) => renderNode(c, depth + 1))}</ul>}
      </li>
    )
  }

  const visible = nodes.filter((n) => !q || matches(n, q))
  // "Select all" covers what's listed: every deck, or only the matches while searching.
  const visibleLeaves = visible.flatMap(leafIds)
  const visibleOn = visibleLeaves.filter((id) => selected.has(id)).length
  function toggleAll() {
    const next = new Set(selected)
    const allOn = visibleOn === visibleLeaves.length
    for (const id of visibleLeaves) {
      if (allOn) next.delete(id)
      else next.add(id)
    }
    onChange(next)
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <label className="flex h-8 flex-1 items-center gap-2 border border-neutral-300 px-2 text-sm">
          <span className="sr-only">Search decks</span>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-500">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search decks and sections" className="min-w-0 flex-1 outline-none" />
        </label>
        <button type="button" onClick={() => onChange(new Set())} className="h-8 px-2 text-sm text-neutral-700 hover:bg-neutral-100">
          Clear
        </button>
      </div>
      <ul aria-label="Decks" className="max-h-60 overflow-y-auto border-t border-neutral-200">
        {visible.length > 0 && (
          <li className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50 py-1.5 pr-1 text-sm">
            <span className="size-5 flex-none" />
            <label className="flex flex-1 cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                className="size-4"
                checked={visibleOn === visibleLeaves.length}
                ref={(el) => {
                  if (el) el.indeterminate = visibleOn > 0 && visibleOn < visibleLeaves.length
                }}
                onChange={toggleAll}
              />
              <span className="flex-1 font-medium">{q ? 'Select all matches' : 'Select all'}</span>
            </label>
            <span className="w-8 text-right text-xs tabular-nums text-neutral-600">{countCards(visible.flatMap((n) => n.cardIds))}</span>
          </li>
        )}
        {visible.length ? (
          visible.map((n) => renderNode(n, 0))
        ) : (
          <li className="py-3 text-sm text-neutral-600">No decks or sections match “{query}”.</li>
        )}
      </ul>
    </div>
  )
}
