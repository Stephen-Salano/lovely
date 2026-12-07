import { open } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'

export default defineEventHandler(async (event) => {
  const viewer = await requireAlbumViewer(event)
  assertMethod(event, ['GET', 'HEAD'])

  const file = getRouterParam(event, 'file') ?? ''
  const match = /^[a-f0-9]{32}(?:-(?:480|1080|1600)\.webp|\.jpg)$/.exec(file)
  // The full-size JPEGs are for Stephen and Daisy's downloads only.
  if (!match || (file.endsWith('.jpg') && viewer.role === 'guest'))
    throw createError({ statusCode: 404, statusMessage: 'Not found' })

  const handle = await open(galleryFile(file), 'r').catch((error: unknown) => {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      throw createError({ statusCode: 404, statusMessage: 'Not found' })
    throw error
  })
  try {
    const { size } = await handle.stat()
    setResponseHeader(event, 'Content-Type', file.endsWith('.jpg') ? 'image/jpeg' : 'image/webp')
    setResponseHeader(event, 'Content-Length', size)
    if (file.endsWith('.jpg'))
      setResponseHeader(event, 'Content-Disposition', `attachment; filename="daisy-graduation-${file}"`)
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
