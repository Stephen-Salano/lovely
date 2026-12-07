export default defineEventHandler(async (event) => {
  await requireRole(event, ['owner'])
  return { photo: await getDaisyGraduationPhoto(event) }
})
