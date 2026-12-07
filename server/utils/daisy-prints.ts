import { randomUUID } from 'node:crypto'
import { rm } from 'node:fs/promises'
import sharp from 'sharp'
import type { DaisyPrint } from '#shared/types/album'
import { daisyPrintLimits } from '#shared/types/album'

interface StoredPrint {
  id: string
  caption: string
  width: number
  height: number
  addedBy: 'owner' | 'recipient'
  createdAt: string
}

const sizes = [480, 960] as const
const indexFile = () => privatePath('prints', 'index.json')
export const printFile = (name: string) => privatePath('prints', name)

function isStoredPrint(value: unknown): value is StoredPrint {
  return isRecord(value) && isString(value.id) && isString(value.caption)
    && typeof value.width === 'number' && typeof value.height === 'number' && isString(value.createdAt)
}

export async function listDaisyPrints(): Promise<DaisyPrint[]> {
  const prints = await readJsonList(indexFile(), isStoredPrint)
  return prints.map((print) => {
    const url = (size: number) => `/api/album/prints/media/${print.id}-${size}.webp`
    return {
      id: print.id,
      src: url(960),
      srcset: sizes.map(size => `${url(size)} ${Math.round(size * print.width / Math.max(print.width, print.height))}w`).join(', '),
      width: print.width,
      height: print.height,
      alt: `Daisy on her graduation day: ${print.caption}`,
      caption: print.caption,
    }
  })
}

/** Adds a print, or returns null when both places are taken. */
export function addDaisyPrint(input: { data: Buffer, caption: string, addedBy: StoredPrint['addedBy'] }) {
  return withLock('prints', async () => {
    const prints = await readJsonList(indexFile(), isStoredPrint)
    if (prints.length >= daisyPrintLimits.count)
      return null

    const upright = await sharp(input.data, { limitInputPixels: 200_000_000, failOn: 'error' })
      .rotate()
      .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
      .toBuffer({ resolveWithObject: true })
      .catch((error: unknown) => {
        console.warn('[prints] unreadable upload:', error instanceof Error ? error.message : error)
        throw createError({ statusCode: 422, statusMessage: 'This photo can’t be read. Try another one, or share it as a JPEG.' })
      })

    const id = randomUUID().replaceAll('-', '')
    const written: string[] = []
    try {
      for (const size of sizes) {
        const webp = await sharp(upright.data).resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toBuffer()
        await writeFileAtomic(printFile(`${id}-${size}.webp`), webp)
        written.push(`${id}-${size}.webp`)
      }
      const print: StoredPrint = { id, caption: input.caption, width: upright.info.width, height: upright.info.height, addedBy: input.addedBy, createdAt: new Date().toISOString() }
      await writeJsonAtomic(indexFile(), [...prints, print])
      return print
    }
    catch (error) {
      await Promise.all(written.map(name => rm(printFile(name), { force: true })))
      throw error
    }
  })
}

export function removeDaisyPrint(id: string) {
  return withLock('prints', async () => {
    const prints = await readJsonList(indexFile(), isStoredPrint)
    if (!prints.some(print => print.id === id))
      return false
    await writeJsonAtomic(indexFile(), prints.filter(print => print.id !== id))
    await Promise.all(sizes.map(size => rm(printFile(`${id}-${size}.webp`), { force: true })))
    return true
  })
}
