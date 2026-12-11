// One side of a card: its formatted HTML when it has some, else plain text with line breaks kept.
// The HTML only ever comes from our own editor (TipTap's schema output), never from imports.
export default function CardText({ text, html }: { text: string; html?: string }) {
  if (html) return <div className="rich" dangerouslySetInnerHTML={{ __html: html }} />
  return <span className="whitespace-pre-line">{text}</span>
}
