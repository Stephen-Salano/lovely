export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname.replace(/\/+$/, '')
  if (path !== '/album' && path !== '/manage')
    return

  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const role = await getAlbumRole(event)
  // The photo manager is the owner's alone; to everyone else it does not exist.
  if (path === '/manage' && role !== 'owner')
    throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  if (!role)
    return sendRedirect(event, '/?gift=open')
})
