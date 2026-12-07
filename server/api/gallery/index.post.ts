import { galleryLimits } from '#shared/types/guests'

const acceptedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif', 'application/octet-stream'])

export default defineEventHandler(async (event) => {
  const viewer = await requireAlbumViewer(event)
  requireAlbumOrigin(event)

  const uploadKey = getRequestHeader(event, 'x-upload-key') ?? ''
  if (!/^[a-z0-9-]{16,64}$/i.test(uploadKey))
    throw createError({ statusCode: 400, statusMessage: 'Missing upload key' })
  let name = ''
  try {
    name = cleanText(decodeURIComponent(getRequestHeader(event, 'x-uploader-name') ?? ''))
  }
  catch {}
  if (!name || visibleLength(name) > 60)
    throw createError({ statusCode: 422, statusMessage: 'Add your name (up to 60 characters)' })

  const type = (getRequestHeader(event, 'content-type') ?? '').split(';')[0]?.trim().toLowerCase() ?? ''
  if (!acceptedTypes.has(type))
    throw createError({ statusCode: 415, statusMessage: 'That file isn’t a photo' })
  const data = await readLimitedBody(event, galleryLimits.bytes, 'That file is too large')
  if (!data.length)
    throw createError({ statusCode: 400, statusMessage: 'Choose a photo first' })

  const saved = await savePhoto({
    data,
    uploadKey,
    email: viewer.email,
    name,
    limit: viewer.role === 'guest' ? galleryLimits.perGuest : null,
  })
  if (!saved)
    throw createError({ statusCode: 429, statusMessage: `You’ve shared ${galleryLimits.perGuest} photos — that’s the limit. Thank you!` })

  setResponseStatus(event, saved.created ? 201 : 200)
  return toGalleryPhoto(saved.photo, viewer.email)
})
