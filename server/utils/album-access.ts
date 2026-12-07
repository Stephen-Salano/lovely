import type { H3Event } from 'h3'

interface AlbumAccessConfig {
  albumOwnerEmail: string
  albumRecipientEmail: string
  public: { albumOpen: boolean }
}

export function albumRoleForEmail(config: AlbumAccessConfig, email: string) {
  if (!config.public.albumOpen)
    return null

  const address = email.trim().toLowerCase()
  if (!address)
    return null
  if (address === config.albumOwnerEmail.trim().toLowerCase())
    return 'owner'
  if (address === config.albumRecipientEmail.trim().toLowerCase())
    return 'recipient'
  return null
}

export async function getAlbumRole(event: H3Event) {
  const config = useRuntimeConfig(event)
  if (!config.public.albumOpen || typeof config.appSecret !== 'string' || config.appSecret.length < 32)
    return null

  const { secure } = await getUserSession(event)
  if (!secure || !('email' in secure) || typeof secure.email !== 'string')
    return null
  return albumRoleForEmail(config, secure.email)
}

export async function requireAlbumAccess(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const role = await getAlbumRole(event)
  if (!role)
    throw createError({ statusCode: 401, statusMessage: 'Sign in to view the album' })
  return role
}

export function requireAlbumOrigin(event: H3Event) {
  if (getRequestHeader(event, 'origin') !== useRuntimeConfig(event).siteOrigin)
    throw createError({ statusCode: 403, statusMessage: 'This action must come from the album' })
}
