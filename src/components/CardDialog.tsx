import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { keycapClass, keycapPrimaryClass } from './Dropdown'
import Modal from './Modal'
import Select from './Select'
import type { RichValue } from './RichField'
import { addCard, cardsForDeck, decks, deleteCard, updateCard, type Card } from '../data/sample'
import { parseDate } from '../data/dates'

// The editor (TipTap) is fetched the first time this dialog opens, not with the app.
const RichField = lazy(() => import('./RichField'))

// The card editor (DESIGN.md › Card dialog). Add: the dialog stays open for the next card.
// Edit: change the text or the deck, or delete. Ctrl/⌘+Enter submits from either field.
// Fits the window: fields grow to a cap then scroll, and the body scrolls between header and footer.
// Closing with unsaved text asks first.

const fieldLabel = 'text-sm font-bold text-neutral-700'
const quietKey = 'h-8 px-2 text-sm text-neutral-700 hover:bg-neutral-100'
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const submitKeys = isMac ? '⌘↵' : 'Ctrl+Enter'
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Stand-in while the editor loads: the same label and box. */
function FieldPlaceholder({ label, minHeight }: { label: string; minHeight: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={fieldLabel}>{label}</span>
      <div className="rich-field inset overflow-hidden">
        <div className="h-[41px]" />
        <div className={minHeight} />
      </div>
    </div>
  )
}

type Step = 'form' | 'delete' | 'discard'

const placeholders = (
  <>
    <FieldPlaceholder label="Term" minHeight="min-h-16" />
    <FieldPlaceholder label="Definition" minHeight="min-h-24" />
  </>
)

export default function CardDialog({
  open,
  onClose,
  deckId,
  card,
}: {
  open: boolean
  onClose: () => void
  /** Deck for new cards. */
  deckId: string
  /** The card to edit; adds a new card when missing. */
  card?: Card
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const [front, setFront] = useState<RichValue>({ text: '' })
  const [back, setBack] = useState<RichValue>({ text: '' })
  /** Optional, for Timeline. Kept as typed. */
  const [date, setDate] = useState('')
  /** Bumped to remount the editors with fresh content (on open, after each add). */
  const [formKey, setFormKey] = useState(0)
  const [deck, setDeck] = useState(deckId)
  const [added, setAdded] = useState<string[]>([])
  const [step, setStep] = useState<Step>('form')
  /** True once this opening's content is set, so the editors mount once, with the right text. */
  const [primed, setPrimed] = useState(false)

  // Fresh form each time it opens (runs after Modal's showModal, so focus sticks).
  useEffect(() => {
    if (!open) {
      setPrimed(false)
      return
    }
    setFront(card ? { text: card.front, html: card.frontHtml } : { text: '' })
    setBack(card ? { text: card.back, html: card.backHtml } : { text: '' })
    setDate(card?.date ?? '')
    setDeck(card?.deckId ?? deckId)
    setAdded([])
    setStep('form')
    setFormKey((k) => k + 1)
    setPrimed(true)
  }, [open, card, deckId])

  const badDate = date.trim() !== '' && !parseDate(date)
  const ready = front.text.trim() !== '' && back.text.trim() !== '' && !badDate
  const dirty = card
    ? front.text !== card.front || back.text !== card.back || front.html !== card.frontHtml || back.html !== card.backHtml || date.trim() !== (card.date ?? '') || deck !== card.deckId
    : front.text.trim() !== '' || back.text.trim() !== ''
  const duplicate = front.text.trim() !== '' && cardsForDeck(deck).some((c) => c.id !== card?.id && same(c.front, front.text))
  const content = () => ({ front: front.text.trim(), back: back.text.trim(), frontHtml: front.html, backHtml: back.html, date: date.trim() || undefined })

  /** Esc / X / backdrop / Cancel: step back out of a confirmation, or ask before losing typing. */
  function holdClose(): boolean {
    if (step !== 'form') {
      setStep('form')
      return true
    }
    if (dirty) {
      setStep('discard')
      return true
    }
    return false
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (step === 'delete') {
      if (card) deleteCard(card.id)
      onClose()
      return
    }
    if (step === 'discard') {
      onClose()
      return
    }
    if (!ready) return
    if (card) {
      updateCard(card.id, { ...content(), deckId: deck })
      onClose()
    } else {
      addCard(deck, content())
      setAdded((a) => [...a, content().front])
      setFront({ text: '' })
      setBack({ text: '' })
      setDate('')
      setFormKey((k) => k + 1)
    }
  }

  const submitForm = () => formRef.current?.requestSubmit()
  const title = step === 'delete' ? 'Delete card' : card ? 'Edit card' : 'Add cards'

  return (
    <Modal open={open} onClose={onClose} title={title} width="max-w-lg" guard={holdClose}>
      <form ref={formRef} onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        {step === 'delete' ? (
          <p className="px-5 py-4 text-sm text-neutral-700">
            “{card?.front}” and its study history will be deleted. This can’t be undone.
          </p>
        ) : (
          // Scrolls when the fields outgrow the window; the header and footer stay put.
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 text-sm">
            {open && (
              <Suspense fallback={placeholders}>
                {primed ? (
                  <>
                    <div className="flex flex-col gap-1">
                      <RichField key={`t${formKey}`} label="Term" initial={front} onChange={setFront} onSubmit={submitForm} autoFocus minHeight="min-h-16" />
                      {duplicate && (
                        <p role="status" className="text-xs text-neutral-600">
                          A card with this term is already in {decks.find((d) => d.id === deck)?.name ?? 'this deck'}.
                        </p>
                      )}
                    </div>
                    <RichField key={`d${formKey}`} label="Definition" initial={back} onChange={setBack} onSubmit={submitForm} minHeight="min-h-24" />
                  </>
                ) : (
                  placeholders
                )}
              </Suspense>
            )}
            <label className="flex flex-col gap-1.5">
              <span className={fieldLabel}>Date</span>
              <input
                value={date}
                onChange={(e) => setDate(e.target.value)}
                onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && (e.preventDefault(), submitForm())}
                placeholder="Optional, for Timeline: 1848, Apr 1861, 1861–1865"
                aria-invalid={badDate}
                aria-describedby={badDate ? 'card-date-error' : undefined}
                className="h-11 inset border-0 px-3.5 text-base outline-none focus-visible:outline-2 focus-visible:outline-ink aria-invalid:outline-2 aria-invalid:outline-solid aria-invalid:outline-missed"
              />
              {badDate && (
                <span id="card-date-error" className="text-xs text-neutral-600">
                  Use a year (1848), a month (Apr 1861) or a span (1861–1865).
                </span>
              )}
            </label>
            <Select label="Deck" value={deck} options={decks.map((d) => ({ value: d.id, label: d.name }))} onChange={setDeck} placement="up" />
          </div>
        )}
        <footer className="flex flex-none flex-wrap items-center gap-2 px-5 pt-3 pb-5">
          {step === 'discard' ? (
            <>
              <p className="flex-1 text-sm text-neutral-700">{card ? 'Discard your changes?' : 'Discard this card?'}</p>
              <button type="button" onClick={() => setStep('form')} className={`inline-flex items-center ${keycapClass}`}>
                Keep editing
              </button>
              <button type="submit" className={`h-10 ${keycapPrimaryClass}`}>Discard</button>
            </>
          ) : (
            <>
              <div className="min-w-0 flex-1 truncate text-sm text-neutral-600" aria-live="polite">
                {card && step === 'form' && (
                  <button type="button" onClick={() => setStep('delete')} className={quietKey}>
                    Delete…
                  </button>
                )}
                {!card &&
                  (added.length > 0 ? (
                    <span title={added.join('\n')}>
                      Added “{added.at(-1)}”{added.length > 1 && ` · ${added.length} so far`}
                    </span>
                  ) : (
                    <span className="hidden sm:inline">{submitKeys} to add</span>
                  ))}
              </div>
              <button
                type="button"
                onClick={() => (step === 'delete' ? setStep('form') : !holdClose() && onClose())}
                className="quiet h-10 px-4 text-[15px] font-bold"
              >
                {!card && added.length > 0 && !dirty ? 'Done' : 'Cancel'}
              </button>
              <button type="submit" disabled={step === 'form' && !ready} className={`h-10 ${keycapPrimaryClass}`}>
                {step === 'delete' ? 'Delete' : card ? 'Save' : 'Add card'}
              </button>
            </>
          )}
        </footer>
      </form>
    </Modal>
  )
}
