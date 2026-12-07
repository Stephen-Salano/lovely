export default defineEventHandler(async (event) => {
  const viewer = await requireAlbumViewer(event)
  requireAlbumOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  const moderator = viewer.role !== 'guest'
  if (!/^[a-f0-9]{32}$/.test(id) || !await deletePhoto(id, photo => moderator || photo.email === viewer.email))
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return sendNoContent(event)
})
