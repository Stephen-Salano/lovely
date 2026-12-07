import type { GuestDuration } from '#shared/types/guests'
import { guestDurations } from '#shared/types/guests'

const isDuration = (value: unknown): value is GuestDuration => guestDurations.some(hours => hours === value)

export default defineEventHandler(async (event) => {
  const viewer = await requireRole(event, ['owner', 'recipient'])
  requireAlbumOrigin(event)

  const body = await readSmallJson(event)
  const email = isRecord(body) && isString(body.email) ? body.email.trim().toLowerCase() : ''
  const name = isRecord(body) && isString(body.name) ? cleanText(body.name) : ''
  const hours = isRecord(body) ? body.hours : undefined
  const action = isRecord(body) && body.action === 'extend' ? 'extend' : 'add'

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    throw createError({ statusCode: 422, statusMessage: 'Enter their Google email address' })
  if (!isDuration(hours))
    throw createError({ statusCode: 422, statusMessage: 'Choose how long they can visit' })
  if (memberRoleForEmail(useRuntimeConfig(event), email))
    throw createError({ statusCode: 422, statusMessage: 'That address already has the album' })

  if (action === 'extend') {
    const guest = await extendGuest(email, hours)
    if (!guest)
      throw createError({ statusCode: 404, statusMessage: 'That guest is no longer on the list' })
    return guest
  }
  if (!name || visibleLength(name) > 60)
    throw createError({ statusCode: 422, statusMessage: 'Add their name (up to 60 characters)' })
  return upsertGuest({ email, name, hours, addedBy: viewer.role === 'owner' ? 'owner' : 'recipient' })
})
