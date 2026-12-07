import { stat } from 'node:fs/promises'
import type { AlbumStats } from '#shared/types/guests'

const latest = (dates: string[]) => dates.length ? dates.reduce((a, b) => (a > b ? a : b)) : null

/** Stephen's numbers page. Counts and names only: no messages, photos or email addresses. */
export default defineEventHandler(async (event): Promise<AlbumStats> => {
  await requireRole(event, ['owner'])
  const now = Date.now()
  const [guests, visits, wishes, photos, prints, emails, counters] = await Promise.all([
    listGuests(), listVisits(), listWishes(), listPhotos(), listDaisyPrints(), outboxStats(), readCounters(),
  ])
  const portraitPublished = await stat(albumMediaPath(event, 'daisy-graduation.webp')).then(() => true, () => false)
  const daisy = visits.find(visit => visit.role === 'recipient')
  const guestEmails = new Set(guests.map(guest => guest.email))

  return {
    generatedAt: new Date(now).toISOString(),
    people: {
      visitors: visits.length,
      guestsInvited: guests.length,
      guestsActive: guests.filter(guest => Date.parse(guest.expiresAt) > now).length,
      guestsVisited: visits.filter(visit => visit.role === 'guest' || guestEmails.has(visit.email)).length,
      invitedByDaisy: guests.filter(guest => guest.addedBy === 'recipient').length,
    },
    daisy: { firstOpened: daisy?.firstSeen ?? null, lastSeen: daisy?.lastSeen ?? null, visits: daisy?.visits ?? 0 },
    wishes: { total: wishes.length, people: new Set(wishes.map(wish => wish.email)).size, latest: latest(wishes.map(wish => wish.createdAt)) },
    emails,
    photos: { total: photos.length, people: new Set(photos.map(photo => photo.email)).size, latest: latest(photos.map(photo => photo.createdAt)) },
    graduates: { portraitPublished, daisyPrints: prints.length },
    kisses: counters.kisses,
    visitors: visits
      .map(({ name, role, firstSeen, lastSeen, visits: count }) => ({ name: name || 'A guest', role, firstSeen, lastSeen, visits: count }))
      .sort((a, b) => b.lastSeen.localeCompare(a.lastSeen)),
  }
})
