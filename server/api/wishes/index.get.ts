export default defineEventHandler(async (event) => {
  const viewer = await requireAlbumViewer(event)
  const wishes = await listWishes()
  return wishes.map(wish => toWish(wish, viewer.email)).reverse()
})
