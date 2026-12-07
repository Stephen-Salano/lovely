/** Counts what a person sees as characters, so an emoji (even 👩🏽‍🎓) counts as one. */
export function visibleLength(text: string) {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    let count = 0
    for (const _ of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text))
      count++
    return count
  }
  return Array.from(text).length
}

/** Trims, drops control and text-direction characters (keeping line breaks in messages) and caps blank lines. Emoji joiners stay. */
export function cleanText(text: string, multiline = false) {
  const withoutControls = text.normalize('NFC')
    .replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, '')
    // Invisible direction overrides can make a name display reversed or disguised.
    .replace(/[\u202A-\u202E\u2066-\u2069\u200E\u200F]/g, '')
  return multiline
    ? withoutControls.replace(/\n{3,}/g, '\n\n').trim()
    : withoutControls.replace(/\s+/g, ' ').trim()
}

export interface LimitNote { tone: 'ok' | 'near' | 'over', text: string }

/**
 * A friendly (and slightly cheeky) note about length, for counters under text fields.
 * `kind` picks the voice: a message, a name or a caption.
 */
export function limitNote(length: number, limit: number, kind: 'message' | 'name' | 'caption' = 'message'): LimitNote {
  const over = length - limit
  if (over > 0) {
    if (kind === 'name')
      return { tone: 'over', text: over > 20 ? 'That’s a whole family tree. Just the name you go by 🙂' : `That’s a lot of name. Keep it to ${limit} characters.` }
    if (kind === 'caption')
      return { tone: 'over', text: over > 20 ? 'Captions are for whispers, not speeches 🤫' : `Short and sweet: ${limit} characters at most.` }
    if (over > 150)
      return { tone: 'over', text: 'At this point, just send her a letter 💌' }
    if (over > 40)
      return { tone: 'over', text: 'We’re not gonna let you type all that 😅' }
    return { tone: 'over', text: `Okay, poet. Trim ${over} character${over === 1 ? '' : 's'} ✂️` }
  }
  if (kind === 'message' && length >= limit * 0.85)
    return { tone: 'near', text: `${limit - length} left. Make them count ✨` }
  return { tone: 'ok', text: '' }
}
