import type { AlbumWords } from '#shared/types/album'
import { wordLimits } from '#shared/types/album'

const file = () => privatePath('words.json')
const defaults: AlbumWords = { essay: defaultEssay, letter: defaultLetter, tenThings: defaultTenThings, greeting: defaultGreeting }
const keys = ['essay', 'letter', 'tenThings', 'greeting'] as const

let cache: AlbumWords | undefined

const isStringList = (value: unknown): value is string[] => Array.isArray(value) && value.every(isString)

/** Stephen's saved words, falling back section by section to the first draft. */
export async function getAlbumWords(): Promise<AlbumWords> {
  if (cache)
    return cache
  const saved = await readJsonList(file(), isRecord).catch(() => [])
  const stored = saved[0] ?? {}
  cache = Object.fromEntries(keys.map(key => [key, isStringList(stored[key]) && stored[key].length ? stored[key] : defaults[key]])) as unknown as AlbumWords
  return cache
}

/** Splits a textarea into paragraphs (blank lines) or lines, cleaned and checked. */
function section(text: unknown, key: typeof keys[number]) {
  if (!isString(text))
    throw createError({ statusCode: 422, statusMessage: 'Something in the form is missing' })
  const pieces = (key === 'tenThings' ? text.split(/\n+/) : text.split(/\n\s*\n/))
    .map(piece => cleanText(piece))
    .filter(Boolean)
  const names = { essay: 'The reflections', letter: 'The letter', tenThings: 'Ten things', greeting: 'Daisy’s greeting' }
  if (key === 'tenThings' && pieces.length !== wordLimits.tenThings)
    throw createError({ statusCode: 422, statusMessage: `Ten things needs exactly ten lines (you have ${pieces.length})` })
  if (!pieces.length || pieces.length > wordLimits[key])
    throw createError({ statusCode: 422, statusMessage: `${names[key]} can have 1 to ${wordLimits[key]} paragraphs` })
  const longest = key === 'tenThings' ? wordLimits.thing : wordLimits.paragraph
  if (pieces.some(piece => visibleLength(piece) > longest))
    throw createError({ statusCode: 422, statusMessage: `${names[key]}: keep each ${key === 'tenThings' ? 'line' : 'paragraph'} under ${longest} characters` })
  return pieces
}

export function saveAlbumWords(body: unknown) {
  if (!isRecord(body))
    throw createError({ statusCode: 400, statusMessage: 'That request couldn’t be read' })
  const words = Object.fromEntries(keys.map(key => [key, section(body[key], key)])) as unknown as AlbumWords
  return withLock('words', async () => {
    // Stored as a one-item list so the shared JSON helpers can read it.
    await writeJsonAtomic(file(), [words])
    cache = words
    return words
  })
}

export const defaultAlbumWords = defaults
