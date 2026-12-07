import { readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { ink } from '#shared/utils/ink'
import type { H3Event } from 'h3'
import type { AlbumClip, AlbumContent, AlbumPhoto, CoverSlide, GlanceTile } from '#shared/types/album'

const mediaUrl = '/api/album/media/'
const graduationPhoto = 'daisy-graduation.webp'

interface MediaInfo { width: number, height: number, widths?: number[] }

export function albumMediaPath(event: H3Event, name: string) {
  return resolve(useRuntimeConfig(event).privateDataDir, 'media', name)
}

export async function getDaisyGraduationPhoto(event: H3Event): Promise<AlbumPhoto | null> {
  try {
    const info = await stat(albumMediaPath(event, graduationPhoto))
    return {
      src: `${mediaUrl}${graduationPhoto}?v=${info.mtimeMs}`,
      width: graduationPhotoWidth,
      height: graduationPhotoHeight,
      alt: 'Daisy on her graduation day',
    }
  }
  catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      return null
    throw error
  }
}

function isMediaInfo(value: unknown): value is MediaInfo {
  return !!value && typeof value === 'object'
    && 'width' in value && typeof value.width === 'number'
    && 'height' in value && typeof value.height === 'number'
    && (!('widths' in value) || (Array.isArray(value.widths) && value.widths.every(width => typeof width === 'number')))
}

export async function getAlbumContent(event: H3Event, canUpload: boolean): Promise<AlbumContent> {
  const words = await getAlbumWords()
  let index: unknown
  try {
    index = JSON.parse(await readFile(albumMediaPath(event, 'index.json'), 'utf8'))
  }
  catch {
    throw createError({ statusCode: 503, statusMessage: 'The album is still being prepared' })
  }

  function info(id: string) {
    const value: unknown = index && typeof index === 'object' && Object.hasOwn(index, id) ? Reflect.get(index, id) : null
    return isMediaInfo(value) ? value : null
  }

  function photo(id: string, alt: string, caption?: string): AlbumPhoto {
    const media = info(id)
    if (!media?.widths?.length)
      throw createError({ statusCode: 503, statusMessage: 'The album is still being prepared' })
    const widths = media.widths
    return {
      src: `${mediaUrl}${id}-${widths.at(-1)}.webp`,
      srcset: widths.map(width => `${mediaUrl}${id}-${width}.webp ${width}w`).join(', '),
      width: media.width,
      height: media.height,
      alt,
      caption,
    }
  }

  function clip(id: string, label: string, alt: string): AlbumClip {
    const media = info(id)
    if (!media)
      throw createError({ statusCode: 503, statusMessage: 'The album is still being prepared' })
    return {
      src: `${mediaUrl}${id}.mp4`,
      poster: { src: `${mediaUrl}${id}-poster.webp`, width: media.width, height: media.height, alt },
      label,
    }
  }

  function slide(id: string, alt: string, focus: CoverSlide['focus'], titleTop: CoverSlide['titleTop'], landscape: CoverSlide['landscape']): CoverSlide {
    return { photo: photo(id, alt), cutout: info(`${id}-cut`) ? photo(`${id}-cut`, '') : null, focus, titleTop, landscape }
  }

  function live(shape: GlanceTile['shape'], moving: AlbumClip, note: string): GlanceTile {
    return { shape, photo: moving.poster, clip: moving, note }
  }

  const backdrop = info('together-backdrop')
  const glance: GlanceTile[] = [
    live('tall', clip('cinema', 'Stephen and Daisy at the movies', 'Stephen and Daisy at the cinema'), 'Movie night'),
    { shape: 'square', photo: photo('movie-screen', 'A cinema screen that reads Send help') },
    { shape: 'wide', photo: photo('wedding-selfie', 'Stephen and Daisy taking a selfie at the wedding'), note: 'My brother’s wedding' },
    { shape: 'tall', photo: photo('wedding-mirror', 'Stephen and Daisy dressed for the wedding in a mirror') },
    { shape: 'square', photo: photo('quiet-call', 'Stephen and Daisy on a video call'), note: 'Late-night calls' },
    { shape: 'tall', photo: photo('quiet-sleep', 'Daisy fast asleep') },
    { shape: 'square', photo: photo('quiet-panda', 'Daisy napping next to a stuffed panda'), note: 'Just resting her eyes' },
    live('wide', clip('run', 'Stephen out on a run', 'Stephen out on a run'), 'One more mile'),
    live('tall', clip('wave', 'Daisy waving hello', 'Daisy waving at the camera outside'), 'Hi, you'),
    { shape: 'tall', photo: photo('movie-foyer', 'Stephen and Daisy smiling at the cinema') },
    { shape: 'wide', photo: photo('movie-peace', 'Stephen and Daisy in the blue light of the cinema') },
    { shape: 'square', photo: photo('quiet-lazy', 'Stephen lying back while Daisy takes a selfie') },
  ]

  return {
    canUpload,
    cover: [
      slide('cover-1', 'Stephen and Daisy in a mirror selfie', { narrow: '42% 40%', wide: '50% 42%' }, { narrow: '33%', wide: '18%' }, { drop: '0%', zoom: 1.5, titleTop: '20%' }),
      slide('cover-2', 'Stephen and Daisy together in warm evening light', { narrow: '50% 0%', wide: '50% 0%' }, { narrow: '8%', wide: '10%' }, { drop: '14%', zoom: 1, titleTop: '3%' }),
      slide('cover-3', 'Stephen and Daisy taking a selfie at the wedding', { narrow: '50% 0%', wide: '50% 0%' }, { narrow: '4%', wide: '6%' }, { drop: '0%', zoom: 1, titleTop: '3%' }),
    ],
    envelope: photo('first-date-mirror', 'Daisy taking a mirror selfie on our first date'),
    sunset: photo('sunset', 'Daisy looking out at the sunset'),
    reflections: {
      photo: photo('wedding-together', 'Stephen and Daisy dressed up together in a mirror'),
      essay: words.essay.map(ink),
    },
    kiss: photo('cheek-kiss', 'Stephen kissing Daisy on the cheek'),
    world: {
      keepsakes: [
        photo('fragrance-bottle', 'The fragrance Daisy bought for Stephen'),
        photo('fragrance-box', 'The fragrance in its box'),
        photo('fragrance-hand', 'Stephen holding the fragrance from Daisy'),
      ],
      letter: words.letter.map(ink),
      filmstrip: [
        photo('first-date-dinner', 'Daisy across the candlelit table on our first date'),
        photo('first-date-laugh', 'Daisy in the mirror on our first date'),
        photo('movie-seats', 'Stephen and Daisy at the cinema'),
        photo('cheek-kiss', 'Stephen kissing Daisy on the cheek'),
      ],
    },
    tenThings: words.tenThings.map(ink),
    glance,
    graduates: {
      stephen: photo('stephen-graduation', 'Stephen in his graduation gown', 'Stephen'),
      daisy: await getDaisyGraduationPhoto(event),
      family: [
        photo('graduation-sister', 'Stephen in his gown with his sister', 'With my sister'),
        photo('graduation-mom', 'Stephen in his gown with his mom', 'With my mom'),
      ],
      daisyFamily: await listDaisyPrints(),
    },
    ending: {
      clip: clip('together', 'Stephen and Daisy in the mirror, a kiss on the cheek', 'Stephen and Daisy in the mirror'),
      backdrop: { src: `${mediaUrl}together-backdrop.webp`, width: backdrop?.width ?? 900, height: backdrop?.height ?? 1600, alt: '' },
    },
  }
}
