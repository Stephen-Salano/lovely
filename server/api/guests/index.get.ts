export default defineEventHandler(async (event) => {
  await requireRole(event, ['owner', 'recipient'])
  return [...await listGuests()].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
})
