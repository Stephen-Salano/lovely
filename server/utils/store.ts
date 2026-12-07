import type { H3Event } from 'h3'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

/** A path inside the private data directory (the Coolify volume). Never served directly. */
export function privatePath(...parts: string[]) {
  return resolve(useRuntimeConfig().privateDataDir, ...parts)
}

const locks = new Map<string, Promise<unknown>>()

/** Runs `task` after every earlier task on the same key has finished, so read-modify-write never races. */
export function withLock<T>(key: string, task: () => Promise<T>): Promise<T> {
  const previous = locks.get(key) ?? Promise.resolve()
  const next = previous.catch(() => {}).then(task)
  locks.set(key, next)
  void next.finally(() => {
    if (locks.get(key) === next)
      locks.delete(key)
  }).catch(() => {})
  return next
}

export async function readJsonList<T>(path: string, isItem: (value: unknown) => value is T): Promise<T[]> {
  let raw: string
  try {
    raw = await readFile(path, 'utf8')
  }
  catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      return []
    throw error
  }
  const parsed: unknown = JSON.parse(raw)
  return Array.isArray(parsed) ? parsed.filter(isItem) : []
}

/** Writes through a temporary file and a rename, so a crash never leaves half a file. */
export async function writeJsonAtomic(path: string, value: unknown) {
  await writeFileAtomic(path, JSON.stringify(value, null, 1))
}

export async function writeFileAtomic(path: string, data: string | Uint8Array) {
  await mkdir(dirname(path), { recursive: true })
  const temporary = `${path}.${randomUUID()}.tmp`
  try {
    await writeFile(temporary, data, { flag: 'wx', mode: 0o640 })
    await rename(temporary, path)
  }
  finally {
    await rm(temporary, { force: true })
  }
}

export const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
export const isString = (value: unknown): value is string => typeof value === 'string'

/**
 * Reads a request body, refusing it as soon as it grows past `maxBytes`,
 * so an oversized request never sits in memory.
 */
export async function readLimitedBody(event: H3Event, maxBytes: number, tooLarge = 'That’s too much to send at once') {
  if (Number(getRequestHeader(event, 'content-length')) > maxBytes)
    throw createError({ statusCode: 413, statusMessage: tooLarge })
  const stream = getRequestWebStream(event)
  if (!stream)
    return Buffer.alloc(0)
  const reader = stream.getReader()
  const pieces: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done)
        break
      length += value.byteLength
      if (length > maxBytes) {
        void reader.cancel().catch(() => {})
        throw createError({ statusCode: 413, statusMessage: tooLarge })
      }
      pieces.push(value)
    }
  }
  finally {
    reader.releaseLock()
  }
  return Buffer.concat(pieces, length)
}

/** A small JSON form body (wishes, guests), capped at 16 KB unless the caller allows more. */
export async function readSmallJson(event: H3Event, maxBytes = 16_384): Promise<unknown> {
  const raw = await readLimitedBody(event, maxBytes)
  try {
    return JSON.parse(raw.toString('utf8'))
  }
  catch {
    throw createError({ statusCode: 400, statusMessage: 'That request couldn’t be read' })
  }
}
