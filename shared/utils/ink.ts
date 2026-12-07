import type { InkMark, InkParagraph } from '#shared/types/album'

const marks: Record<string, InkMark> = { '==': 'highlight', '++': 'lavender', '__': 'underline', '((': 'circle' }
const token = /==(.+?)==|\+\+(.+?)\+\+|__(.+?)__|\(\((.+?)\)\)|\[de:(.+?)\|(.+?)\]/g

/**
 * Turns lightly marked-up copy into segments the album can ink in:
 * ==pink highlight==, ++lavender highlight++, __pen underline__, ((pen circle)),
 * and [de:German phrase|English gloss].
 */
export function ink(source: string): InkParagraph {
  const paragraph: InkParagraph = []
  let last = 0
  for (const match of source.matchAll(token)) {
    if (match.index > last)
      paragraph.push({ text: source.slice(last, match.index) })
    const [whole, highlight, lavender, underline, circle, german, english] = match
    if (german && english) {
      paragraph.push({ text: german, gloss: english })
    }
    else {
      const text = highlight ?? lavender ?? underline ?? circle ?? ''
      paragraph.push({ text, mark: marks[whole.slice(0, 2)] })
    }
    last = match.index + whole.length
  }
  if (last < source.length)
    paragraph.push({ text: source.slice(last) })
  return paragraph
}
