import type { GalleryPhoto } from '#shared/types/guests'
import { galleryLimits } from '#shared/types/guests'

export type CropAspect = 'original' | '4:5' | '1:1' | '16:9'
export interface Crop { aspect: CropAspect, zoom: number, x: number, y: number }

export interface QueueItem {
  id: string
  fileName: string
  status: 'preparing' | 'ready' | 'waiting' | 'uploading' | 'retrying' | 'done' | 'failed'
  progress: number
  /** A small preview made in the browser; missing only when the browser cannot read the format. */
  thumb: string | null
  width: number
  height: number
  crop: Crop
  note: string
  retryIn: number
}

interface Payload { file: File, prepared: Blob | null }

const retryDelays = [2, 5, 15, 30, 60]
export const aspectRatio: Record<Exclude<CropAspect, 'original'>, number> = { '4:5': 4 / 5, '1:1': 1, '16:9': 16 / 9 }

/** Where a crop sits inside the photo, as fractions; shared by the cropper preview and the export. */
export function cropRegion(width: number, height: number, crop: Crop) {
  if (crop.aspect === 'original')
    return { x: 0, y: 0, w: 1, h: 1 }
  const aspect = aspectRatio[crop.aspect]
  const base = Math.max(aspect / width, 1 / height)
  const w = aspect / (width * base * crop.zoom)
  const h = 1 / (height * base * crop.zoom)
  return { x: (1 - w) * crop.x, y: (1 - h) * crop.y, w, h }
}

function toBlob(canvas: HTMLCanvasElement, quality = 0.86) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('encode'))), 'image/jpeg', quality))
}

async function loadImage(source: Blob) {
  const url = URL.createObjectURL(source)
  try {
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    await image.decode()
    return image
  }
  finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * Shrinks a camera photo (often 12–48 MP on an iPhone) to at most 2048 px on its long
 * edge. Drawing to a canvas also applies the photo's rotation and drops its metadata,
 * including location. Nobody is ever told a photo is too big.
 */
export async function shrinkPhoto(file: File) {
  const image = await loadImage(file)
  const scale = Math.min(1, galleryLimits.longEdge / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
  const blob = await toBlob(canvas)
  canvas.width = canvas.height = 0
  return { blob, width: image.naturalWidth * scale, height: image.naturalHeight * scale }
}

export async function cropPhoto(source: Blob, crop: Crop) {
  if (crop.aspect === 'original')
    return source
  const image = await loadImage(source)
  const region = cropRegion(image.naturalWidth, image.naturalHeight, crop)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.naturalWidth * region.w)
  canvas.height = Math.round(image.naturalHeight * region.h)
  canvas.getContext('2d')?.drawImage(
    image,
    image.naturalWidth * region.x,
    image.naturalHeight * region.y,
    canvas.width,
    canvas.height,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  const blob = await toBlob(canvas, 0.88)
  canvas.width = canvas.height = 0
  return blob
}

function send(body: Blob, name: string, key: string, onProgress: (fraction: number) => void) {
  return new Promise<{ status: number, body: unknown }>((resolve) => {
    const request = new XMLHttpRequest()
    request.open('POST', '/api/gallery')
    request.responseType = 'json'
    request.timeout = 120_000
    request.setRequestHeader('Content-Type', body.type || 'application/octet-stream')
    request.setRequestHeader('X-Upload-Key', key)
    request.setRequestHeader('X-Uploader-Name', encodeURIComponent(name))
    request.upload.onprogress = event => event.lengthComputable && onProgress(event.loaded / event.total)
    request.onload = () => resolve({ status: request.status, body: request.response })
    request.onerror = request.ontimeout = request.onabort = () => resolve({ status: 0, body: null })
    request.send(body)
  })
}

const isGalleryPhoto = (value: unknown): value is GalleryPhoto => !!value && typeof value === 'object'
  && 'id' in value && typeof value.id === 'string' && 'thumb' in value && typeof value.thumb === 'string'
  && 'width' in value && typeof value.width === 'number' && 'height' in value && typeof value.height === 'number'

const messageOf = (body: unknown) => body && typeof body === 'object' && 'statusMessage' in body && typeof body.statusMessage === 'string' ? body.statusMessage : ''

export function useUploadQueue(onUploaded: (photo: GalleryPhoto) => void) {
  const items = ref<QueueItem[]>([])
  const payloads = new Map<string, Payload>()
  let preparing = Promise.resolve()
  let running = false

  const active = computed(() => items.value.some(item => ['preparing', 'waiting', 'uploading', 'retrying'].includes(item.status)))
  const ready = computed(() => items.value.filter(item => item.status === 'ready'))
  const done = computed(() => items.value.filter(item => item.status === 'done').length)

  const find = (id: string) => items.value.find(item => item.id === id)

  function add(files: Iterable<File>) {
    for (const file of files) {
      if (file.type && !file.type.startsWith('image/'))
        continue
      const item: QueueItem = { id: crypto.randomUUID(), fileName: file.name, status: 'preparing', progress: 0, thumb: null, width: 0, height: 0, crop: { aspect: 'original', zoom: 1, x: 0.5, y: 0.5 }, note: '', retryIn: 0 }
      items.value.push(item)
      payloads.set(item.id, { file, prepared: null })
      // One photo at a time: decoding several 48 MP photos at once can crash a phone browser.
      preparing = preparing.then(() => prepare(item.id))
    }
  }

  async function prepare(id: string) {
    const payload = payloads.get(id)
    const item = find(id)
    if (!payload || !item)
      return
    try {
      const { blob, width, height } = await shrinkPhoto(payload.file)
      payload.prepared = blob
      Object.assign(item, { thumb: URL.createObjectURL(blob), width, height, status: 'ready' })
    }
    catch {
      // Usually a HEIC photo on a browser that cannot show it; the server can still try.
      Object.assign(item, {
        status: payload.file.size > galleryLimits.bytes ? 'failed' : 'ready',
        note: payload.file.size > galleryLimits.bytes ? 'This file can’t be read here. Try sharing it as a JPEG.' : 'No preview on this device — we’ll still send it.',
      })
    }
  }

  async function setCrop(id: string, crop: Crop) {
    const item = find(id)
    const payload = payloads.get(id)
    if (!item || !payload?.prepared)
      return
    item.crop = crop
    const preview = await cropPhoto(payload.prepared, crop)
    if (item.thumb)
      URL.revokeObjectURL(item.thumb)
    item.thumb = URL.createObjectURL(preview)
  }

  function source(id: string) {
    const payload = payloads.get(id)
    return payload?.prepared ? URL.createObjectURL(payload.prepared) : null
  }

  function remove(id: string) {
    const item = find(id)
    if (item?.thumb)
      URL.revokeObjectURL(item.thumb)
    payloads.delete(id)
    items.value = items.value.filter(entry => entry.id !== id)
  }

  function start(name: string) {
    for (const item of items.value) {
      if (item.status === 'ready')
        item.status = 'waiting'
    }
    void run(name)
  }

  function retry(id: string, name: string) {
    const item = find(id)
    if (item && payloads.has(id)) {
      Object.assign(item, { status: 'waiting', note: '', progress: 0 })
      void run(name)
    }
  }

  const wait = (seconds: number, item: QueueItem) => new Promise<void>((resolve) => {
    item.retryIn = seconds
    const timer = setInterval(() => {
      item.retryIn--
      if (item.retryIn <= 0) {
        clearInterval(timer)
        resolve()
      }
    }, 1000)
  })

  const online = () => navigator.onLine ? Promise.resolve() : new Promise<void>(resolve => addEventListener('online', () => resolve(), { once: true }))

  async function upload(item: QueueItem, name: string) {
    const payload = payloads.get(item.id)
    if (!payload)
      return
    const key = item.id
    const body = payload.prepared ? await cropPhoto(payload.prepared, item.crop) : payload.file

    for (let attempt = 0; ; attempt++) {
      await online()
      item.status = 'uploading'
      item.progress = 0
      const response = await send(body, name, key, (fraction) => { item.progress = fraction })
      if (response.status === 200 || response.status === 201) {
        item.status = 'done'
        item.progress = 1
        payloads.delete(item.id)
        if (isGalleryPhoto(response.body))
          onUploaded(response.body)
        return
      }
      const transient = response.status === 0 || response.status === 408 || response.status >= 500
      const delay = retryDelays[attempt]
      if (!transient || delay === undefined) {
        item.status = 'failed'
        // Only our own 4xx answers are written for people; anything else gets a plain note.
        item.note = (!transient && messageOf(response.body)) || 'This photo didn’t upload. Check your connection and tap retry.'
        return
      }
      item.status = 'retrying'
      item.note = 'Connection hiccup — trying again'
      await wait(delay, item)
    }
  }

  async function run(name: string) {
    if (running)
      return
    running = true
    try {
      await preparing
      let next: QueueItem | undefined
      while ((next = items.value.find(item => item.status === 'waiting')))
        await upload(next, name)
    }
    finally {
      running = false
    }
  }

  function warnBeforeLeaving(event: BeforeUnloadEvent) {
    if (active.value)
      event.preventDefault()
  }

  onMounted(() => addEventListener('beforeunload', warnBeforeLeaving))
  onBeforeUnmount(() => {
    removeEventListener('beforeunload', warnBeforeLeaving)
    for (const item of items.value) {
      if (item.thumb)
        URL.revokeObjectURL(item.thumb)
    }
  })

  return { items, ready, done, active, add, setCrop, source, remove, start, retry }
}
