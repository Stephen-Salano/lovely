export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname.replace(/\/+$/, '')
  if (path !== '/album' && path !== '/manage')
    return

  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const role = await getAlbumRole(event)
  if (!role)
    return sendRedirect(event, '/?gift=open')
  if (path === '/manage' && role !== 'owner')
    return sendRedirect(event, '/album')
})
