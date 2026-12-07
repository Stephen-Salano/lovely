import { open } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'

export default defineEventHandler(async (event) => {
  await requireAlbumViewer(event)
  assertMethod(event, ['GET', 'HEAD'])

  const file = getRouterParam(event, 'file') ?? ''
  if (!/^[a-f0-9]{32}-(?:480|960)\.webp$/.test(file))
    throw createError({ statusCode: 404, statusMessage: 'Not found' })

  const handle = await open(printFile(file), 'r').catch((error: unknown) => {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      throw createError({ statusCode: 404, statusMessage: 'Not found' })
    throw error
  })
  try {
    const { size } = await handle.stat()
    setResponseHeader(event, 'Content-Type', 'image/webp')
    // Each print has its own id, so this browser can keep it for a while.
    setResponseHeader(event, 'Cache-Control', 'private, max-age=3600')
    setResponseHeader(event, 'Content-Length', size)
    if (event.method === 'HEAD' || event.node.res.destroyed)
      return send(event, '')
    await pipeline(handle.createReadStream(), event.node.res)
  }
  catch (error) {
    if (!(event.node.res.destroyed && error instanceof Error && 'code' in error))
      throw error
  }
  finally {
    await handle.close()
  }
})
