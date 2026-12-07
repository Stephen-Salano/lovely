export default defineEventHandler(async (event) => {
  if (await requireAlbumAccess(event) !== 'owner')
    throw createError({ statusCode: 403, statusMessage: 'Only Stephen can manage the graduation photo' })

  return { photo: await getDaisyGraduationPhoto(event) }
})
