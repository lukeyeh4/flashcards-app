import { useId, useRef } from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

// A formatted text field for one side of a card (TipTap). Loaded lazily by CardDialog, so the
// editor's code is only fetched when you add or edit a card. See DESIGN.md › Card dialog.

/** A side's content: plain text always; HTML only when it has formatting. */
export type RichValue = { text: string; html?: string }

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** Plain text as editor paragraphs (one per line). */
const textToHtml = (text: string) => text.split('\n').map((l) => `<p>${escape(l)}</p>`).join('')

function valueOf(editor: Editor): RichValue {
  const text = editor.getText({ blockSeparator: '\n' })
  const html = editor.getHTML()
  // Store HTML only if it says more than the text does.
  return { text, html: html === textToHtml(text) ? undefined : html }
}

const tools: { label: string; keys: string; mark: string; run: (e: Editor) => void; active: (e: Editor) => boolean; icon: string; style?: string }[] = [
  { label: 'Bold', keys: '⌘B', mark: 'bold', icon: 'B', style: 'font-bold', run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive('bold') },
  { label: 'Italic', keys: '⌘I', mark: 'italic', icon: 'I', style: 'italic font-serif', run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive('italic') },
  { label: 'Underline', keys: '⌘U', mark: 'underline', icon: 'U', style: 'underline', run: (e) => e.chain().focus().toggleUnderline().run(), active: (e) => e.isActive('underline') },
  { label: 'Strikethrough', keys: '⌘⇧S', mark: 'strike', icon: 'S', style: 'line-through', run: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive('strike') },
  { label: 'Code', keys: '⌘E', mark: 'code', icon: '</>', style: 'font-mono text-xs', run: (e) => e.chain().focus().toggleCode().run(), active: (e) => e.isActive('code') },
  { label: 'Bulleted list', keys: '⌘⇧8', mark: 'bulletList', icon: '•', style: 'text-lg', run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive('bulletList') },
  { label: 'Numbered list', keys: '⌘⇧7', mark: 'orderedList', icon: '1.', run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive('orderedList') },
  { label: 'Code block', keys: '⌘⌥C', mark: 'codeBlock', icon: '{ }', style: 'font-mono text-xs', run: (e) => e.chain().focus().toggleCodeBlock().run(), active: (e) => e.isActive('codeBlock') },
]

export default function RichField({
  label,
  initial,
  onChange,
  onSubmit,
  autoFocus = false,
  minHeight = 'min-h-24',
}: {
  label: string
  initial: RichValue
  onChange: (value: RichValue) => void
  /** Ctrl/⌘+Enter. */
  onSubmit: () => void
  autoFocus?: boolean
  minHeight?: string
}) {
  const labelId = useId()
  // Handlers change every render; the editor is created once.
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const onSubmitRef = useRef(onSubmit)
  onSubmitRef.current = onSubmit

  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: false, blockquote: false, horizontalRule: false, link: false })],
    content: initial.html ?? textToHtml(initial.text),
    // Focus as soon as the editor exists (TipTap's own autofocus waits a tick, and keys typed
    // in that gap would land on the dialog's close button).
    onCreate: ({ editor }) => {
      if (autoFocus) editor.view.focus()
    },
    onUpdate: ({ editor }) => onChangeRef.current(valueOf(editor)),
    editorProps: {
      // Grows with the text up to ~40% of the window, then scrolls (the toolbar stays in view).
      attributes: {
        'aria-labelledby': labelId,
        'aria-multiline': 'true',
        role: 'textbox',
        class: `rich ${minHeight} max-h-[40dvh] overflow-y-auto px-3 py-2 text-base outline-none`,
      },
      handleKeyDown: (_view, e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
          e.preventDefault()
          onSubmitRef.current()
          return true
        }
        return false
      },
    },
  })

  // Only re-render the toolbar when what's active changes.
  const active = useEditorState({
    editor,
    selector: ({ editor }) => (editor ? tools.map((t) => t.active(editor)) : tools.map(() => false)),
  })

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} onClick={() => editor?.commands.focus()} className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
        {label}
      </span>
      <div className="rich-field border border-neutral-300 bg-white focus-within:border-neutral-500">
        {/* Formatting keys: mouse/touch; from the keyboard use the shortcuts (in each key's title). */}
        <div role="toolbar" aria-label={`${label} formatting`} className="flex flex-wrap gap-0.5 border-b border-neutral-200 px-1.5 py-1">
          {tools.map((t, i) => (
            <button
              key={t.mark}
              type="button"
              tabIndex={-1}
              aria-label={t.label}
              aria-pressed={active[i]}
              title={`${t.label} (${t.keys})`}
              // Keep focus (and the selection) in the editor.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor && t.run(editor)}
              className={`flex h-8 min-w-8 items-center justify-center px-1.5 text-sm text-neutral-700 hover:bg-neutral-100 ${active[i] ? 'bg-neutral-200 text-neutral-900' : ''} ${t.style ?? ''}`}
            >
              {t.icon}
            </button>
          ))}
        </div>
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
