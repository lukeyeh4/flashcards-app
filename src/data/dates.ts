// Card dates for Timeline: read what people type ("1848", "Apr 1861", "1861-04-12", "1861–1865",
// "c. 1607") into a sortable key and a tidy label. Pure: no React, no app data.

export type CardDate = {
  /** Sorts chronologically: year + fraction for month/day. Spans sort by their start. */
  key: number
  /** Shown on cards and after Check: "1848", "Apr 1861", "1861–1865". */
  label: string
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const MONTH_LABEL = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function at(year: number, month?: number, day?: number): number {
  return year + (month ? (month - 1) / 12 : 0) + (day ? (day - 1) / 372 : 0)
}

const validMonth = (m: number) => m >= 1 && m <= 12
const validDay = (d: number) => d >= 1 && d <= 31

/** Undefined when the text isn't a date Timeline can place. */
export function parseDate(input: string | undefined): CardDate | undefined {
  const s = (input ?? '').trim().replace(/^(c\.|ca\.|circa)\s*/i, '')
  if (!s) return undefined
  let m: RegExpMatchArray | null

  // ISO-ish: 1861, 1861-04, 1861-04-12 (an ASCII hyphen + 1–2 digits ≤ 12 is a month, not a span).
  if ((m = s.match(/^(\d{3,4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/))) {
    const [y, mo, d] = [Number(m[1]), m[2] && Number(m[2]), m[3] && Number(m[3])]
    if (mo && !validMonth(mo)) {
      // "1861-65": a short span, handled below.
    } else if (d && !validDay(d)) return undefined
    else if (mo) return { key: at(y, mo, d || undefined), label: d ? `${MONTH_LABEL[mo - 1]} ${d}, ${y}` : `${MONTH_LABEL[mo - 1]} ${y}` }
    else return { key: at(y), label: String(y) }
  }

  // Spans: 1861–1865, 1861-65, 1754 to 1763. Sorted by the start year.
  if ((m = s.match(/^(\d{3,4})\s*(?:[-–—]|to)\s*(\d{2,4})$/i))) {
    const start = Number(m[1])
    let end = Number(m[2])
    if (m[2].length === 2) end = Math.floor(start / 100) * 100 + end
    if (end <= start) return undefined
    return { key: at(start), label: `${start}–${end}` }
  }

  // Month names: Apr 1861, April 12 1861, April 12, 1861, 12 April 1861.
  if ((m = s.match(/^([a-z]{3,})\.?\s+(?:(\d{1,2}),?\s+)?(\d{3,4})$/i)) || (m = s.match(/^(\d{1,2})\s+([a-z]{3,})\.?,?\s+(\d{3,4})$/i))) {
    const [name, day] = /^\d/.test(m[1]) ? [m[2], m[1]] : [m[1], m[2]]
    const mo = MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1
    const d = day ? Number(day) : undefined
    if (!mo || (d && !validDay(d))) return undefined
    const y = Number(m[3])
    return { key: at(y, mo, d), label: d ? `${MONTH_LABEL[mo - 1]} ${d}, ${y}` : `${MONTH_LABEL[mo - 1]} ${y}` }
  }
  return undefined
}

// --- Finding a date inside card text (Import) ---

const YEAR = '(1[0-9]{3}|20[0-9]{2})' // 1000–2099
const MONTH_NAME = '(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)'
const PATTERNS = [
  // April 12, 1861 · Apr. 1861 · April 12th 1861
  new RegExp(`\\b${MONTH_NAME}\\.?\\s+(?:(\\d{1,2})(?:st|nd|rd|th)?,?\\s+)?${YEAR}\\b(?!s)`, 'gi'),
  // 12 April 1861
  new RegExp(`\\b(\\d{1,2})\\s+${MONTH_NAME}\\.?,?\\s+${YEAR}\\b(?!s)`, 'gi'),
  // 1861–1865 · 1861-65 · 1754 to 1763
  new RegExp(`\\b${YEAR}\\s*(?:[-–—]|to)\\s*(\\d{2,4})\\b(?!s)`, 'gi'),
  // 1848 (not "1850s", not part of a longer number like 1,848 or 18480)
  new RegExp(`(?<![\\d,.$])\\b${YEAR}\\b(?![\\d,]|s\\b)`, 'g'),
]

/**
 * The first date written in `text` ("Compromise of 1850", "began April 12, 1861", "1861–1865"),
 * as a tidy label, or undefined. Where two readings start at the same place, the longer wins
 * (a full date over its year, a span over its first year).
 */
export function findDate(text: string): string | undefined {
  let best: { at: number; len: number; label: string } | undefined
  for (const re of PATTERNS) {
    for (const m of text.matchAll(re)) {
      const date = parseDate(m[0].replace(/(\d)(st|nd|rd|th)/i, '$1'))
      if (!date || m.index === undefined) continue
      if (!best || m.index < best.at || (m.index === best.at && m[0].length > best.len)) best = { at: m.index, len: m[0].length, label: date.label }
    }
  }
  return best?.label
}
