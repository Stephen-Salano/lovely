import { open } from 'node:fs/promises'
import { Zip, ZipPassThrough } from 'fflate'

const slug = (text: string) => text.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 40) || 'guest'

/** Every shared photo as full-size JPEGs in one zip, streamed so memory stays flat. Stephen and Daisy only. */
export default defineEventHandler(async (event) => {
  await requireRole(event, ['owner', 'recipient'])
  const photos = await listPhotos()

  setResponseHeaders(event, {
    'Content-Type': 'application/zip',
    'Content-Disposition': 'attachment; filename="daisy-graduation-day.zip"',
  })

  const response = event.node.res
  const zip = new Zip((error, chunk, final) => {
    if (error) {
      response.destroy(error)
      return
    }
    response.write(chunk)
    if (final)
      response.end()
  })

  for (const [index, photo] of photos.entries()) {
    if (response.destroyed)
      break
    const entry = new ZipPassThrough(`${String(index + 1).padStart(3, '0')}-${slug(photo.name)}.jpg`)
    entry.mtime = new Date(photo.createdAt)
    zip.add(entry)
    const handle = await open(galleryFile(`${photo.id}.jpg`), 'r').catch(() => null)
    if (!handle) {
      entry.push(new Uint8Array(0), true)
      continue
    }
    try {
      for await (const chunk of handle.createReadStream())
        entry.push(chunk instanceof Uint8Array ? chunk : new Uint8Array(), false)
      entry.push(new Uint8Array(0), true)
    }
    finally {
      await handle.close()
    }
  }
  zip.end()
  event._handled = true
})
