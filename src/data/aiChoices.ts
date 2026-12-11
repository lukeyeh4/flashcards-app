import { db, type StoredChoices } from './db'

// AI-written wrong answers for practice tests (Claude Haiku). The correct answer always comes from the
// card; Claude may only tidy its formatting (checked below). Results are saved per card and side in
// IndexedDB, so each card costs one request, once. Any failure falls back to the deck's own answers.
//
// Runs in the browser with the user's own key (Settings › Practice tests). The key stays in this
// browser's localStorage and is sent only to Anthropic; it's left out of backups.
// The request itself is in aiRequest.ts (loaded on demand).

const KEY_STORAGE = 'anthropic-api-key'
/** Items per request. Small batches sent at once: a test waits for the slowest batch, not one long reply. */
const BATCH = 4

export function getApiKey(): string {
  return localStorage.getItem(KEY_STORAGE) ?? ''
}
export function setApiKey(key: string) {
  if (key) localStorage.setItem(KEY_STORAGE, key)
  else localStorage.removeItem(KEY_STORAGE)
}

/** One multiple-choice question to write wrong answers for. */
export type ChoiceItem = {
  cardId: string
  /** Which side is the answer: 'definition' when the prompt shows the term. */
  side: 'definition' | 'term'
  prompt: string
  answer: string
}
export type AiChoices = { answer: string; wrong: string[] }

const cacheKey = (item: ChoiceItem) => `${item.cardId}:${item.side}`

/** Letters and digits only, lowercased: two answers that differ only in formatting compare equal. */
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')

/** Keep only usable wrong answers: non-empty, distinct, and not the correct answer in other clothes. */
function clean(answer: string, wrong: string[]): string[] {
  const seen = new Set([norm(answer)])
  return wrong
    .map((w) => w.trim())
    .filter((w) => {
      const n = norm(w)
      if (!n || seen.has(n)) return false
      seen.add(n)
      return true
    })
    .slice(0, 3)
}

/** Claude's raw reply checked against the cards: usable wrong answers, and a tidied answer only if it's the same text. */
function check(items: ChoiceItem[], raw: { id: string; answer: string; wrong: string[] }[]) {
  const out = new Map<number, AiChoices>()
  for (const r of raw) {
    const i = Number(r.id)
    const item = items[i]
    if (!item) continue
    const wrong = clean(item.answer, r.wrong)
    if (wrong.length < 3) continue
    const answer = r.answer.trim() && norm(r.answer) === norm(item.answer) ? r.answer.trim() : item.answer
    out.set(i, { answer, wrong })
  }
  return out
}

/** Why AI choices weren't used, for a one-line note in the test. */
export type AiProblem = 'key' | 'offline' | 'failed'

/**
 * Wrong answers for each item, keyed by `cardId:side`: from the cache, else from Claude.
 * Items Claude couldn't do are simply missing from the result.
 */
export async function aiChoicesFor(
  items: ChoiceItem[],
  context: { deck: string; examples: string[] },
  signal?: AbortSignal,
): Promise<{ choices: Map<string, AiChoices>; problem?: AiProblem }> {
  const choices = new Map<string, AiChoices>()
  const saved = await db.choices.bulkGet(items.map(cacheKey)).catch(() => [] as (StoredChoices | undefined)[])
  const todo: ChoiceItem[] = []
  items.forEach((item, i) => {
    const s = saved[i]
    if (s && s.prompt === item.prompt && s.answer === item.answer) choices.set(cacheKey(item), { answer: s.tidied, wrong: s.wrong })
    else todo.push(item)
  })
  const apiKey = getApiKey()
  if (!todo.length || !apiKey) return { choices }
  if (!navigator.onLine) return { choices, problem: 'offline' }

  const { makeClient, requestChoices, classify } = await import('./aiRequest')
  const client = makeClient(apiKey)
  const batches = Array.from({ length: Math.ceil(todo.length / BATCH) }, (_, b) => todo.slice(b * BATCH, (b + 1) * BATCH))
  let problem: AiProblem | undefined
  const results = await Promise.allSettled(
    batches.map((batch) =>
      requestChoices(
        client,
        {
          deck: context.deck,
          other_answers_in_deck: context.examples,
          items: batch.map((it, i) => ({ id: String(i), answer_is_the: it.side, prompt: it.prompt, correct_answer: it.answer })),
        },
        signal,
      ),
    ),
  )
  const rows: StoredChoices[] = []
  results.forEach((r, b) => {
    if (r.status === 'rejected') {
      const kind = classify(r.reason)
      if (kind === 'key') problem = 'key'
      else if (kind !== 'aborted') problem ??= kind
      return
    }
    for (const [i, c] of check(batches[b], r.value)) {
      const item = batches[b][i]
      choices.set(cacheKey(item), c)
      rows.push({ key: cacheKey(item), prompt: item.prompt, answer: item.answer, tidied: c.answer, wrong: c.wrong, at: Date.now() })
    }
  })
  if (rows.length) db.choices.bulkPut(rows).catch((e) => console.error('Saving AI choices failed', e))
  return { choices, problem }
}

/** Forget every saved AI answer (Settings). */
export function clearAiChoices() {
  return db.choices.clear()
}
