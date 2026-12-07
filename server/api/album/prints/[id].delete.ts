export default defineEventHandler(async (event) => {
  await requireRole(event, ['owner', 'recipient'])
  requireAlbumOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  if (!/^[a-f0-9]{32}$/.test(id) || !await removeDaisyPrint(id))
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { prints: await listDaisyPrints() }
})
