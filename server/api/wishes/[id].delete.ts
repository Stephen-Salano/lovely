export default defineEventHandler(async (event) => {
  const viewer = await requireAlbumViewer(event)
  requireAlbumOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  const moderator = viewer.role === 'owner' || viewer.role === 'recipient'
  if (!/^[0-9a-f-]{36}$/.test(id) || !await removeWish(id, wish => moderator || wish.email === viewer.email))
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return sendNoContent(event)
})
