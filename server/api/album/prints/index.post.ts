import { daisyPrintLimits } from '#shared/types/album'
import { galleryLimits } from '#shared/types/guests'

/** Daisy (or Stephen) adds a print beside her graduation portrait. */
export default defineEventHandler(async (event) => {
  const viewer = await requireRole(event, ['owner', 'recipient'])
  requireAlbumOrigin(event)

  let caption = ''
  try {
    caption = cleanText(decodeURIComponent(getRequestHeader(event, 'x-caption') ?? ''))
  }
  catch {}
  if (!caption || visibleLength(caption) > daisyPrintLimits.caption)
    throw createError({ statusCode: 422, statusMessage: `Add a short caption (up to ${daisyPrintLimits.caption} characters)` })
  if (!(getRequestHeader(event, 'content-type') ?? '').startsWith('image/'))
    throw createError({ statusCode: 415, statusMessage: 'That file isn’t a photo' })

  const data = await readLimitedBody(event, galleryLimits.bytes, 'That file is too large')
  if (!data.length)
    throw createError({ statusCode: 400, statusMessage: 'Choose a photo first' })

  const print = await addDaisyPrint({ data, caption, addedBy: viewer.role === 'owner' ? 'owner' : 'recipient' })
  if (!print)
    throw createError({ statusCode: 409, statusMessage: 'There’s room for two photos. Remove one to add another.' })
  setResponseStatus(event, 201)
  return { prints: await listDaisyPrints() }
})
