/*
 * A tiny visitor log for Stephen's numbers page. Only people already allowed in are
 * counted (the album needs sign-in), so it holds nothing beyond what the guest list does:
 * who, their role, and when they came. A "visit" is an album open at least 30 minutes after
 * the last one, so reloads and quick returns don't inflate it.
 */
import type { AlbumRole } from '#shared/types/guests'

export interface VisitEntry {
  email: string
  name: string
  role: AlbumRole
  firstSeen: string
  lastSeen: string
  visits: number
}

const file = () => privatePath('visits.json')
const counterFile = () => privatePath('counters.json')
const newVisitAfterMs = 30 * 60_000

function isVisit(value: unknown): value is VisitEntry {
  return isRecord(value) && isString(value.email) && isString(value.name) && isString(value.firstSeen)
    && isString(value.lastSeen) && typeof value.visits === 'number'
    && (value.role === 'owner' || value.role === 'recipient' || value.role === 'guest')
}

export function listVisits() {
  return readJsonList(file(), isVisit)
}

export function recordVisit(viewer: { email: string, name: string, role: AlbumRole }) {
  return withLock('visits', async () => {
    const visits = await listVisits()
    const now = new Date()
    const entry = visits.find(visit => visit.email === viewer.email)
    if (!entry) {
      visits.push({ email: viewer.email, name: viewer.name, role: viewer.role, firstSeen: now.toISOString(), lastSeen: now.toISOString(), visits: 1 })
    }
    else {
      if (now.getTime() - Date.parse(entry.lastSeen) > newVisitAfterMs)
        entry.visits += 1
      entry.lastSeen = now.toISOString()
      entry.name = viewer.name || entry.name
      entry.role = viewer.role
    }
    await writeJsonAtomic(file(), visits)
  })
}

interface Counters { kisses: number }
const isCounters = (value: unknown): value is Counters => isRecord(value) && typeof value.kisses === 'number'

export async function readCounters(): Promise<Counters> {
  return (await readJsonList(counterFile(), isCounters))[0] ?? { kisses: 0 }
}

export function addKisses(count: number) {
  return withLock('counters', async () => {
    const counters = await readCounters()
    counters.kisses += count
    await writeJsonAtomic(counterFile(), [counters])
  })
}
