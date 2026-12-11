// Turn pasted text or an imported file into cards. Pure: no React, no app data.
// Handles Quizlet/Knowt-style exports (term⇥definition per line), CSV/TSV (quoted fields, extra columns
// ignored, except a third column that reads as a date), "term - definition" lists, Anki "Notes in Plain Text" exports (#header lines, HTML), and JSON.

import { parseDate } from './dates'

export type Separator = 'tab' | 'comma' | 'semicolon' | 'dash'
export type ParsedCard = {
  front: string
  back: string
  /** The side's source HTML when it has formatting tags (made safe by `richImport` before it's saved). */
  frontHtml?: string
  backHtml?: string
  /** From a third column (or a date/year field in JSON) when it reads as a date. */
  date?: string
}
export type ParseResult = {
  cards: ParsedCard[]
  /** Non-empty rows without both a term and a definition. */
  skipped: number
  /** What was used: the chosen or detected separator, or JSON. */
  format: Separator | 'json'
}

export const separatorNames: Record<Separator | 'json', string> = {
  tab: 'Tab',
  comma: 'Comma',
  semicolon: 'Semicolon',
  dash: 'Dash',
  json: 'JSON',
}

const delimiters: Record<Exclude<Separator, 'dash'>, string> = { tab: '\t', comma: ',', semicolon: ';' }
const HEADER_WORDS = new Set(['term', 'terms', 'definition', 'definitions', 'front', 'back', 'question', 'answer', 'word', 'meaning'])

/** A third column becomes the card's date when it reads as one (Timeline); otherwise it's ignored. */
const dateOf = (s: string | undefined) => (s && parseDate(s) ? s.trim() : undefined)

/** A field's source, kept when it has formatting tags the card editor supports. */
const FORMAT_TAGS = /<(b|strong|i|em|u|s|strike|del|code|pre|ul|ol)\b/i
const formatted = (s: string) => (FORMAT_TAGS.test(s) ? s : undefined)
/** A card from two source fields: plain text always, plus the source HTML when it's formatted. */
const side = (front: string, back: string) => ({ front: clean(front), back: clean(back), frontHtml: formatted(front), backHtml: formatted(back) })

/** Rows of fields; quoted fields may hold the delimiter, newlines and "" for a quote. */
function splitDelimited(text: string, delim: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') quoted = false
      else field += ch
    } else if (ch === '"' && field.trim() === '') {
      quoted = true
      field = ''
    } else if (ch === delim) {
      row.push(field)
      field = ''
    } else if (ch === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += ch
  }
  row.push(field)
  rows.push(row)
  return rows
}

/** "term - definition" (also – and —): split at the first spaced dash. */
function splitDash(text: string): string[][] {
  return text.split('\n').map((line) => {
    const m = line.match(/\s+[-–—]\s+/)
    return m && m.index !== undefined ? [line.slice(0, m.index), line.slice(m.index + m[0].length)] : [line]
  })
}

function rowsFor(text: string, sep: Separator) {
  return sep === 'dash' ? splitDash(text) : splitDelimited(text, delimiters[sep])
}

/** Anki and some exports carry HTML: keep line breaks, drop tags, decode entities. */
function clean(s: string): string {
  let t = s.replace(/\r/g, '')
  if (/[<&]/.test(t)) {
    t = t.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|li)>/gi, '\n')
    t =
      typeof DOMParser === 'undefined'
        ? t.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
        : (new DOMParser().parseFromString(t, 'text/html').body.textContent ?? '')
  }
  return t.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

function toCards(rows: string[][]): { cards: ParsedCard[]; skipped: number } {
  const cards: ParsedCard[] = []
  let skipped = 0
  rows.forEach((r, i) => {
    const [front = '', back = '', third] = r.map(clean)
    const [rawFront = '', rawBack = ''] = r
    if (!front && !back && r.every((f) => !f.trim())) return // blank line
    // A first row like "Term,Definition" is a header, not a card.
    if (i === 0 && HEADER_WORDS.has(front.toLowerCase()) && HEADER_WORDS.has(back.toLowerCase())) return
    if (front && back) cards.push({ ...side(rawFront, rawBack), front, back, date: dateOf(third) })
    else skipped++
  })
  return { cards, skipped }
}

function fromJson(text: string): ParsedCard[] | null {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return null
  }
  const list = Array.isArray(data) ? data : (data as { cards?: unknown })?.cards
  if (!Array.isArray(list)) return null
  const pick = (o: Record<string, unknown>, keys: string[]) => keys.map((k) => o[k]).find((v) => typeof v === 'string') as string | undefined
  return list.flatMap((item) => {
    if (Array.isArray(item) && typeof item[0] === 'string' && typeof item[1] === 'string') return [{ ...side(item[0], item[1]), date: dateOf(item[2] === undefined ? undefined : String(item[2])) }]
    if (item && typeof item === 'object') {
      const o = item as Record<string, unknown>
      const front = pick(o, ['front', 'term', 'question', 'word'])
      const back = pick(o, ['back', 'definition', 'answer', 'meaning'])
      const when = o.date ?? o.year
      if (front && back) return [{ ...side(front, back), date: dateOf(typeof when === 'number' ? String(when) : (when as string | undefined)) }]
    }
    return []
  })
}

/** Parse with a given separator, or detect it ('auto'): the one that gives the most cards. */
export function parseCards(input: string, separator: Separator | 'auto' = 'auto'): ParseResult {
  let text = input.replace(/^﻿/, '').replace(/\r\n?/g, '\n')

  const trimmed = text.trim()
  if (separator === 'auto' && (trimmed.startsWith('[') || trimmed.startsWith('{'))) {
    const cards = fromJson(trimmed)
    if (cards) return { cards, skipped: 0, format: 'json' }
  }

  // Anki plain-text export: leading "#key:value" lines; "#separator:…" names the separator.
  let ankiSep: Separator | undefined
  const lines = text.split('\n')
  let skip = 0
  while (skip < lines.length && /^#[a-z ]+:/i.test(lines[skip])) {
    const m = lines[skip].match(/^#separator:(\w+)/i)
    if (m) ankiSep = ({ tab: 'tab', comma: 'comma', semicolon: 'semicolon' } as Record<string, Separator>)[m[1].toLowerCase()]
    skip++
  }
  text = lines.slice(skip).join('\n')

  if (separator !== 'auto') return { ...toCards(rowsFor(text, separator)), format: separator }
  if (ankiSep) return { ...toCards(rowsFor(text, ankiSep)), format: ankiSep }

  // Most cards wins; ties go to the earlier (stricter) separator.
  const order: Separator[] = ['tab', 'semicolon', 'comma', 'dash']
  let best: ParseResult = { cards: [], skipped: 0, format: 'tab' }
  for (const sep of order) {
    const r = { ...toCards(rowsFor(text, sep)), format: sep }
    if (r.cards.length > best.cards.length) best = r
  }
  // Nothing parsed: report every line as skipped under Tab.
  return best.cards.length ? best : { ...toCards(rowsFor(text, 'tab')), format: 'tab' }
}
