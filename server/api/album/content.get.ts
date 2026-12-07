export default defineEventHandler(async (event) => {
  const role = await requireAlbumAccess(event)
  return getAlbumContent(event, role === 'owner')
})
