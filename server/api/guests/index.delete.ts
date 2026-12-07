export default defineEventHandler(async (event) => {
  await requireRole(event, ['owner', 'recipient'])
  requireAlbumOrigin(event)
  const body = await readSmallJson(event)
  const email = isRecord(body) && isString(body.email) ? body.email.trim().toLowerCase() : ''
  if (!await removeGuest(email))
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return sendNoContent(event)
})
