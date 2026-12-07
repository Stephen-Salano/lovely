export default defineEventHandler(async (event) => {
  await requireRole(event, ['owner'])
  requireAlbumOrigin(event)
  return { words: await saveAlbumWords(await readSmallJson(event, 48_000)) }
})
