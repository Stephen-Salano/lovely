/** Stephen's words as editable text, with the first draft for comparison. Stephen only. */
export default defineEventHandler(async (event) => {
  await requireRole(event, ['owner'])
  return { words: await getAlbumWords(), draft: defaultAlbumWords }
})
