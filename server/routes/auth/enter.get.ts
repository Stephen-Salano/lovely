export default defineEventHandler(async (event) => {
  if (!useRuntimeConfig(event).public.albumOpen)
    return sendRedirect(event, '/')

  return sendRedirect(event, await getAlbumRole(event) ? '/album' : '/auth/google')
})
