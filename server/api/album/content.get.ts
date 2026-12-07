export default defineEventHandler(async (event) => {
  const viewer = await requireAlbumViewer(event)
  return { ...await getAlbumContent(event, viewer.role === 'owner'), viewer: toViewer(viewer) }
})
