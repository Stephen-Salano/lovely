import type { GuestDuration, GuestEntry } from '#shared/types/guests'

const file = () => privatePath('guests.json')
let cache: GuestEntry[] | undefined

function isGuestEntry(value: unknown): value is GuestEntry {
  return isRecord(value) && isString(value.email) && isString(value.name) && isString(value.expiresAt)
    && isString(value.addedAt) && (value.addedBy === 'owner' || value.addedBy === 'recipient')
}

export async function listGuests() {
  cache ??= await readJsonList(file(), isGuestEntry)
  return cache
}

export async function findActiveGuest(email: string) {
  const address = email.trim().toLowerCase()
  const now = Date.now()
  return (await listGuests()).find(guest => guest.email === address && Date.parse(guest.expiresAt) > now) ?? null
}

function save(guests: GuestEntry[]) {
  cache = guests
  return writeJsonAtomic(file(), guests)
}

export function upsertGuest(input: { email: string, name: string, hours: GuestDuration, addedBy: GuestEntry['addedBy'] }) {
  return withLock('guests', async () => {
    const guests = [...await listGuests()]
    const now = new Date()
    const entry: GuestEntry = {
      email: input.email,
      name: input.name,
      expiresAt: new Date(now.getTime() + input.hours * 3_600_000).toISOString(),
      addedAt: now.toISOString(),
      addedBy: input.addedBy,
    }
    const index = guests.findIndex(guest => guest.email === input.email)
    if (index >= 0)
      guests[index] = { ...entry, addedAt: guests[index]?.addedAt ?? entry.addedAt }
    else
      guests.push(entry)
    await save(guests)
    return entry
  })
}

/** Adds time from whichever is later: now, or the current end of their access. */
export function extendGuest(email: string, hours: GuestDuration) {
  return withLock('guests', async () => {
    const guests = [...await listGuests()]
    const guest = guests.find(entry => entry.email === email)
    if (!guest)
      return null
    const from = Math.max(Date.now(), Date.parse(guest.expiresAt))
    guest.expiresAt = new Date(from + hours * 3_600_000).toISOString()
    await save(guests)
    return guest
  })
}

export function removeGuest(email: string) {
  return withLock('guests', async () => {
    const guests = await listGuests()
    const kept = guests.filter(guest => guest.email !== email)
    if (kept.length !== guests.length)
      await save(kept)
    return kept.length !== guests.length
  })
}
