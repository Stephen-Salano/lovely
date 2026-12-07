import { kissBatchLimit } from '#shared/types/guests'

/** Counts kisses sent from the Inside Her World photo. Batched by the browser. */
export default defineEventHandler(async (event) => {
  await requireAlbumViewer(event)
  requireAlbumOrigin(event)
  const body = await readSmallJson(event, 256)
  const count = isRecord(body) && typeof body.count === 'number' && Number.isInteger(body.count) ? body.count : 0
  if (count < 1 || count > kissBatchLimit)
    throw createError({ statusCode: 422, statusMessage: 'That’s not a kiss count' })
  await addKisses(count)
  setResponseStatus(event, 204)
  return null
})
