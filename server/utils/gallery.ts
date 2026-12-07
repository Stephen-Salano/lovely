import { randomUUID } from 'node:crypto'
import { rm } from 'node:fs/promises'
import sharp from 'sharp'
import type { GalleryPhoto } from '#shared/types/guests'
import { galleryLimits } from '#shared/types/guests'

export interface StoredPhoto {
  id: string
  uploadKey: string
  email: string
  name: string
  width: number
  height: number
  createdAt: string
}

const sizes = [480, 1080, 1600] as const
const indexFile = () => privatePath('gallery', 'index.json')
export const galleryFile = (name: string) => privatePath('gallery', name)

function isStoredPhoto(value: unknown): value is StoredPhoto {
  return isRecord(value) && isString(value.id) && isString(value.uploadKey) && isString(value.email) && isString(value.name)
    && typeof value.width === 'number' && typeof value.height === 'number' && isString(value.createdAt)
}

export function listPhotos() {
  return readJsonList(indexFile(), isStoredPhoto)
}

export function toGalleryPhoto(photo: StoredPhoto, viewerEmail: string): GalleryPhoto {
  const url = (size: number) => `/api/gallery/media/${photo.id}-${size}.webp`
  const available = sizes.filter(size => size <= Math.max(photo.width, photo.height) || size === sizes[0])
  return {
    id: photo.id,
    name: photo.name,
    width: photo.width,
    height: photo.height,
    src: url(1080),
    srcset: available.map(size => `${url(size)} ${Math.round(size * Math.min(1, photo.width / Math.max(photo.width, photo.height)))}w`).join(', '),
    thumb: url(480),
    full: url(1600),
    createdAt: photo.createdAt,
    mine: photo.email === viewerEmail,
  }
}

/**
 * Turns whatever arrived (usually the browser's shrunken JPEG, sometimes an original
 * the browser could not read) into an upright, metadata-free 2048px JPEG plus WebP sizes.
 * One photo at a time, so a burst of uploads cannot exhaust the server's memory.
 */
export function savePhoto(input: { data: Buffer, uploadKey: string, email: string, name: string, limit: number | null }) {
  return withLock('gallery-process', async () => {
    const existing = (await listPhotos()).find(photo => photo.uploadKey === input.uploadKey && photo.email === input.email)
    if (existing)
      return { photo: existing, created: false }
    if (input.limit !== null && (await listPhotos()).filter(photo => photo.email === input.email).length >= input.limit)
      return null

    // Anything sharp cannot decode (a damaged file, an unsupported format, a huge-pixel bomb)
    // becomes one friendly answer; the details stay in the server log.
    const { data: full, info } = await sharp(input.data, { limitInputPixels: 200_000_000, failOn: 'error' })
      .rotate()
      .resize({ width: galleryLimits.longEdge, height: galleryLimits.longEdge, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer({ resolveWithObject: true })
      .catch((error: unknown) => {
        console.warn('[gallery] unreadable upload:', error instanceof Error ? error.message : error)
        throw createError({ statusCode: 422, statusMessage: 'This photo can’t be read. Try sharing it again, or as a JPEG.' })
      })

    const id = randomUUID().replaceAll('-', '')
    const written: string[] = []
    try {
      await writeFileAtomic(galleryFile(`${id}.jpg`), full)
      written.push(`${id}.jpg`)
      for (const size of sizes) {
        const webp = await sharp(full)
          .resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: size > 1000 ? 82 : 78 })
          .toBuffer()
        await writeFileAtomic(galleryFile(`${id}-${size}.webp`), webp)
        written.push(`${id}-${size}.webp`)
      }

      const photo: StoredPhoto = {
        id,
        uploadKey: input.uploadKey,
        email: input.email,
        name: input.name,
        width: info.width,
        height: info.height,
        createdAt: new Date().toISOString(),
      }
      await withLock('gallery', async () => writeJsonAtomic(indexFile(), [...await listPhotos(), photo]))
      return { photo, created: true }
    }
    catch (error) {
      await Promise.all(written.map(name => rm(galleryFile(name), { force: true })))
      throw error
    }
  })
}

export function deletePhoto(id: string, allowed: (photo: StoredPhoto) => boolean) {
  return withLock('gallery', async () => {
    const photos = await listPhotos()
    const photo = photos.find(entry => entry.id === id)
    if (!photo || !allowed(photo))
      return false
    await writeJsonAtomic(indexFile(), photos.filter(entry => entry.id !== id))
    await Promise.all([`${id}.jpg`, ...sizes.map(size => `${id}-${size}.webp`)].map(name => rm(galleryFile(name), { force: true })))
    return true
  })
}
