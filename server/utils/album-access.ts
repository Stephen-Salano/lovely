import type { H3Event } from 'h3'
import type { AlbumRole, Viewer } from '#shared/types/guests'

interface AlbumAccessConfig {
  albumOwnerEmail: string
  albumRecipientEmail: string
  public: { albumOpen: boolean }
}

/** Stephen and Daisy, from runtime configuration. */
export function memberRoleForEmail(config: AlbumAccessConfig, email: string): 'owner' | 'recipient' | null {
  const address = email.trim().toLowerCase()
  if (!address)
    return null
  if (address === config.albumOwnerEmail.trim().toLowerCase())
    return 'owner'
  if (address === config.albumRecipientEmail.trim().toLowerCase())
    return 'recipient'
  return null
}

/** Stephen, Daisy, or a guest whose access has not run out. Checked on every request, so revoking is immediate. */
export async function albumRoleForEmail(config: AlbumAccessConfig, email: string): Promise<AlbumRole | null> {
  if (!config.public.albumOpen)
    return null
  return memberRoleForEmail(config, email) ?? (await findActiveGuest(email) ? 'guest' : null)
}

async function sessionEmail(event: H3Event) {
  const config = useRuntimeConfig(event)
  if (!config.public.albumOpen || typeof config.appSecret !== 'string' || config.appSecret.length < 32)
    return null
  const { secure } = await getUserSession(event)
  if (!secure || !('email' in secure) || typeof secure.email !== 'string')
    return null
  return secure.email.trim().toLowerCase()
}

export async function getAlbumViewer(event: H3Event) {
  const email = await sessionEmail(event)
  if (!email)
    return null
  const config = useRuntimeConfig(event)
  const role = await albumRoleForEmail(config, email)
  if (!role)
    return null
  const guest = role === 'guest' ? await findActiveGuest(email) : null
  const name = role === 'owner' ? 'Stephen' : role === 'recipient' ? 'Daisy' : guest?.name ?? ''
  return { email, role, name }
}

export async function getAlbumRole(event: H3Event) {
  return (await getAlbumViewer(event))?.role ?? null
}

export async function requireAlbumViewer(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const viewer = await getAlbumViewer(event)
  if (!viewer)
    throw createError({ statusCode: 401, statusMessage: 'Sign in to view the album' })
  return viewer
}

export async function requireAlbumAccess(event: H3Event) {
  return (await requireAlbumViewer(event)).role
}

/** For pages and actions that only some roles have; everyone else is told it does not exist. */
export async function requireRole(event: H3Event, roles: readonly AlbumRole[]) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const viewer = await getAlbumViewer(event)
  if (!viewer || !roles.includes(viewer.role))
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return viewer
}

export function toViewer(viewer: { role: AlbumRole, name: string }): Viewer {
  return { role: viewer.role, name: viewer.name }
}

export function requireAlbumOrigin(event: H3Event) {
  if (getRequestHeader(event, 'origin') !== useRuntimeConfig(event).siteOrigin)
    throw createError({ statusCode: 403, statusMessage: 'This action must come from the album' })
}
