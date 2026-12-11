// Deck colours (picked in New deck / Rename). A deck's stack is drawn in its colour; see DESIGN.md › Deck stack.

export const deckColors = ['ochre', 'clay', 'sage', 'sky', 'plum'] as const
export type DeckColor = (typeof deckColors)[number]

/** face (top card), low (lower layers), edge (layer outlines). */
export const deckPaint: Record<DeckColor, { face: string; low: string; edge: string }> = {
  ochre: { face: '#FBEACB', low: '#F0D7A6', edge: '#CFAE6B' },
  clay: { face: '#F8E0D5', low: '#EEC8B7', edge: '#CD9A83' },
  sage: { face: '#E6F0E1', low: '#D2E2CB', edge: '#A9C29F' },
  sky: { face: '#E1ECF4', low: '#CADCEA', edge: '#94AFC4' },
  plum: { face: '#F0E4F1', low: '#E0CCE4', edge: '#AE91B6' },
}

/** Decks made before colours existed get one from their id, so it stays the same. */
export function colorOf(deck: { id: string; color?: DeckColor }): DeckColor {
  if (deck.color) return deck.color
  let h = 0
  for (const ch of deck.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return deckColors[h % deckColors.length]
}
