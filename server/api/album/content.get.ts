import { ink } from '#shared/utils/ink'

export default defineEventHandler(async (event) => {
  const viewer = await requireAlbumViewer(event)
  // Counted for Stephen's numbers page; a hiccup here never blocks the magazine.
  await recordVisit(viewer).catch(error => console.error('[visits]', error))
  const content = await getAlbumContent(event, viewer.role === 'owner')
  // The greeting is personal: Daisy reads it, and Stephen can preview it. Guests never receive it.
  const greeting = viewer.role === 'guest' ? undefined : (await getAlbumWords()).greeting.map(ink)
  return { ...content, greeting, viewer: toViewer(viewer) }
})
