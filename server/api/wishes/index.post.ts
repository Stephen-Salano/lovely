import type { WishReceipt } from '#shared/types/guests'
import { wishLimits } from '#shared/types/guests'

export default defineEventHandler(async (event): Promise<WishReceipt> => {
  // Guests and Stephen send wishes; Daisy is the one being congratulated.
  const viewer = await requireRole(event, ['guest', 'owner'])
  requireAlbumOrigin(event)

  const body = await readSmallJson(event)
  const name = isRecord(body) && isString(body.name) ? cleanText(body.name) : ''
  const message = isRecord(body) && isString(body.message) ? cleanText(body.message, true) : ''
  const key = isRecord(body) && isString(body.key) && /^[a-z0-9-]{16,64}$/i.test(body.key) ? body.key : ''
  if (!key)
    throw createError({ statusCode: 400, statusMessage: 'Missing wish key' })
  if (!name || visibleLength(name) > wishLimits.name)
    throw createError({ statusCode: 422, statusMessage: 'Add your name (up to 60 characters)' })
  if (!message || visibleLength(message) > wishLimits.message)
    throw createError({ statusCode: 422, statusMessage: 'Write a short message (up to 280 characters)' })

  const saved = await addWish({ email: viewer.email, name, message, key }, wishLimits.perGuest)
  if (!saved)
    throw createError({ statusCode: 429, statusMessage: 'You’ve sent Daisy all your wishes. Thank you!' })
  const { wish } = saved

  let email = mailConfigured()
  if (email && saved.created) {
    email = await enqueueWishEmail(wish.id)
    if (email)
      void drainOutbox().catch(error => console.error('[outbox]', error))
  }
  setResponseStatus(event, 202)
  return { wish: toWish(wish, viewer.email), delivery: email ? 'email' : 'wall' }
})
