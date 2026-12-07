export default defineEventHandler(async (event) => {
  requireAlbumOrigin(event)
  await clearUserSession(event)
  return sendRedirect(event, '/', 303)
})
