import { randomUUID } from 'node:crypto'
import type { Wish } from '#shared/types/guests'

export interface StoredWish {
  id: string
  email: string
  name: string
  message: string
  createdAt: string
  /** Set by the browser so a retried send never creates a second wish. */
  key?: string
}

const file = () => privatePath('wishes.json')

function isStoredWish(value: unknown): value is StoredWish {
  return isRecord(value) && isString(value.id) && isString(value.email) && isString(value.name)
    && isString(value.message) && isString(value.createdAt)
}

export function listWishes() {
  return readJsonList(file(), isStoredWish)
}

export function toWish(wish: StoredWish, viewerEmail: string): Wish {
  return { id: wish.id, name: wish.name, message: wish.message, createdAt: wish.createdAt, mine: wish.email === viewerEmail }
}

/** Saves the wish, or returns null when this guest has already sent their share. */
export function addWish(input: { email: string, name: string, message: string, key: string }, limit: number) {
  return withLock('wishes', async () => {
    const wishes = await listWishes()
    const repeat = wishes.find(wish => wish.key === input.key && wish.email === input.email)
    if (repeat)
      return { wish: repeat, created: false }
    if (wishes.filter(wish => wish.email === input.email).length >= limit)
      return null
    const wish: StoredWish = { id: randomUUID(), ...input, createdAt: new Date().toISOString() }
    await writeJsonAtomic(file(), [...wishes, wish])
    return { wish, created: true }
  })
}

export function removeWish(id: string, allowed: (wish: StoredWish) => boolean) {
  return withLock('wishes', async () => {
    const wishes = await listWishes()
    const wish = wishes.find(entry => entry.id === id)
    if (!wish || !allowed(wish))
      return false
    await writeJsonAtomic(file(), wishes.filter(entry => entry.id !== id))
    return true
  })
}
