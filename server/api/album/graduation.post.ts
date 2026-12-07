import { randomUUID } from 'node:crypto'
import { rename, rm, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

export default defineEventHandler(async (event) => {
  if (await requireAlbumAccess(event) !== 'owner')
    throw createError({ statusCode: 403, statusMessage: 'Only Stephen can publish the graduation photo' })
  requireAlbumOrigin(event)

  if (getRequestHeader(event, 'content-type') !== 'image/jpeg')
    throw createError({ statusCode: 415, statusMessage: 'Choose a photo that can be saved as JPEG' })
  if (Number(getRequestHeader(event, 'content-length')) > graduationPhotoLimit)
    throw createError({ statusCode: 413, statusMessage: 'The photo is too large' })

  const stream = getRequestWebStream(event)
  if (!stream)
    throw createError({ statusCode: 400, statusMessage: 'Choose a photo first' })
  const reader = stream.getReader()
  const pieces: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done)
        break
      length += value.byteLength
      if (length > graduationPhotoLimit) {
        void reader.cancel().catch(() => {})
        throw createError({ statusCode: 413, statusMessage: 'The photo is too large' })
      }
      pieces.push(value)
    }
  }
  finally {
    reader.releaseLock()
  }

  const jpeg = Buffer.concat(pieces, length)
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8 || jpeg[2] !== 0xff)
    throw createError({ statusCode: 415, statusMessage: 'The file is not a JPEG photo' })

  const image = await sharp(jpeg, { limitInputPixels: 4_000_000 })
    .resize(graduationPhotoWidth, graduationPhotoHeight, { fit: 'cover' })
    .webp({ quality: 86 })
    .toBuffer()
    .catch(() => {
      throw createError({ statusCode: 422, statusMessage: 'This photo could not be read' })
    })

  const temporary = albumMediaPath(event, `.upload-${randomUUID()}`)
  try {
    await writeFile(temporary, image, { flag: 'wx', mode: 0o640 })
    await rename(temporary, albumMediaPath(event, 'daisy-graduation.webp'))
  }
  finally {
    await rm(temporary, { force: true })
  }

  return { photo: await getDaisyGraduationPhoto(event) }
})
