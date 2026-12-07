import { open } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'

export default defineEventHandler(async (event) => {
  await requireAlbumAccess(event)
  assertMethod(event, ['GET', 'HEAD'])

  const file = getRouterParam(event, 'file')
  if (!file || !/^[a-z0-9]+(?:-[a-z0-9]+)*\.(webp|mp4)$/.test(file))
    throw createError({ statusCode: 404, statusMessage: 'Media not found' })

  const handle = await open(albumMediaPath(event, file), 'r').catch((error: unknown) => {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      throw createError({ statusCode: 404, statusMessage: 'Media not found' })
    throw error
  })
  const video = file.endsWith('.mp4')

  try {
    const { size } = await handle.stat()
    setResponseHeader(event, 'Content-Type', video ? 'video/mp4' : 'image/webp')
    // Kept in this signed-in browser only (never a shared cache), so scrolling back or
    // returning later doesn't download every photo and clip again.
    setResponseHeader(event, 'Cache-Control', 'private, max-age=3600')
    if (video)
      setResponseHeader(event, 'Accept-Ranges', 'bytes')

    let start = 0
    let end = size - 1
    const range = video && event.method === 'GET' ? getRequestHeader(event, 'range') : undefined
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range)
      const [, first, last] = match ?? []
      if (first) {
        start = Number(first)
        end = last ? Math.min(end, Number(last)) : end
      }
      else if (last) {
        start = Math.max(0, size - Number(last))
      }
      if ((!first && !last) || start > end || start >= size) {
        setResponseHeader(event, 'Content-Range', `bytes */${size}`)
        return sendNoContent(event, 416)
      }
      setResponseStatus(event, 206)
      setResponseHeader(event, 'Content-Range', `bytes ${start}-${end}/${size}`)
    }

    setResponseHeader(event, 'Content-Length', end - start + 1)
    if (event.method === 'HEAD')
      return send(event, '')
    if (event.node.res.destroyed)
      return

    await pipeline(handle.createReadStream({ start, end }), event.node.res)
  }
  catch (error) {
    const disconnected = event.node.res.destroyed && error instanceof Error && 'code' in error
      && (error.code === 'ERR_STREAM_PREMATURE_CLOSE' || error.code === 'ERR_STREAM_UNABLE_TO_PIPE')
    if (!disconnected)
      throw error
  }
  finally {
    await handle.close()
  }
})
