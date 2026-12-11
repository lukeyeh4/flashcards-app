import { generateHTML, generateJSON, type JSONContent } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'

// Card formatting shared by the card editor and imports. Loaded lazily (TipTap is large).

/** What a card side can hold: bold, italic, underline, strike, code, line breaks, lists, code blocks. */
export const cardExtensions = [StarterKit.configure({ heading: false, blockquote: false, horizontalRule: false, link: false })]

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** Plain text as editor paragraphs (one per line). */
export const textToHtml = (text: string) => text.split('\n').map((l) => `<p>${escape(l)}</p>`).join('')

const hasFormatting = (n: JSONContent): boolean =>
  !!n.marks?.length || ['bulletList', 'orderedList', 'codeBlock'].includes(n.type ?? '') || !!n.content?.some(hasFormatting)

/**
 * Imported HTML (e.g. an Anki export field) as card HTML: parsed through the editor's schema, so only
 * the formatting above survives (no scripts, styles, links or images). Undefined when nothing's formatted.
 */
export function importedHtml(source: string): string | undefined {
  const doc = generateJSON(source.replace(/<div\b[^>]*>/gi, '<p>').replace(/<\/div>/gi, '</p>'), cardExtensions)
  return hasFormatting(doc) ? generateHTML(doc, cardExtensions) : undefined
}
