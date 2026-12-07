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
