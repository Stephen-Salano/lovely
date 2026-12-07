<script setup lang="ts">
import type { Viewer, GalleryList, GalleryPhoto } from '#shared/types/guests'
import '@fontsource/inspiration/latin-400.css'
import '@fontsource-variable/caveat/wght.css'
import '~/assets/css/album.css'
import '~/assets/css/studio.css'

useSeoMeta({ title: 'Graduation Day · For Daisy', robots: 'noindex, nofollow' })

const [{ data: gallery, error, refresh }, { data: me }] = await Promise.all([
  useFetch<GalleryList>('/api/gallery', { key: 'gallery', dedupe: 'defer' }),
  useFetch<Viewer>('/api/album/viewer', { key: 'viewer' }),
])
if (error.value)
  throw createError({ statusCode: error.value.statusCode || 500, statusMessage: 'The gallery could not be opened' })

useLiveRefresh(refresh)
const viewer = computed<Viewer>(() => me.value ?? { role: 'guest', name: '' })
const name = useSenderName(() => viewer.value.name)
const picker = useTemplateRef<HTMLInputElement>('picker')
const editor = useTemplateRef<HTMLDialogElement>('editor')
const lightbox = useTemplateRef<HTMLDialogElement>('lightbox')
const filter = ref<string | null>(null)
const editing = ref<{ id: string, src: string } | null>(null)
const viewing = ref<GalleryPhoto | null>(null)
const dropping = ref(false)
const nameMissing = ref(false)

const queue = useUploadQueue((photo) => {
  // useFetch data is a shallow ref: replace the list rather than changing it in place.
  const current = gallery.value
  if (!current)
    return
  gallery.value = {
    ...current,
    photos: [photo, ...current.photos.filter(entry => entry.id !== photo.id)],
    remaining: current.remaining === null ? null : Math.max(0, current.remaining - 1),
  }
})

const photos = computed(() => gallery.value?.photos ?? [])
const people = computed(() => {
  const counts = new Map<string, number>()
  for (const photo of photos.value)
    counts.set(photo.name, (counts.get(photo.name) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])
})
const shown = computed(() => filter.value ? photos.value.filter(photo => photo.name === filter.value) : photos.value)
const inFlight = computed(() => queue.items.value.filter(item => item.status !== 'done' && item.status !== 'ready').length)
const statusLine = computed(() => {
  const total = queue.items.value.filter(item => item.status !== 'ready').length
  if (!total)
    return ''
  if (queue.active.value)
    return `Sharing ${queue.done.value + 1 > total ? total : queue.done.value + 1} of ${total}… You can keep looking around; just keep this page open until it’s done.`
  const failed = queue.items.value.filter(item => item.status === 'failed').length
  return failed ? `${queue.done.value} shared. ${failed} need${failed === 1 ? 's' : ''} another try.` : `All ${queue.done.value} shared with Daisy. Thank you! 💜`
})

function shape(photo: GalleryPhoto, index: number) {
  const ratio = photo.width / photo.height
  if (ratio >= 1.45)
    return 'wide'
  if (ratio <= 0.72)
    return 'tall'
  return index % 7 === 0 ? 'big' : 'square'
}

function pick(event: Event) {
  if (event.target instanceof HTMLInputElement && event.target.files) {
    queue.add(event.target.files)
    event.target.value = ''
  }
}

function drop(event: DragEvent) {
  dropping.value = false
  if (event.dataTransfer?.files.length)
    queue.add(event.dataTransfer.files)
}

const nameNote = computed(() => limitNote(visibleLength(name.value.trim()), 60, 'name'))

function share() {
  if (nameNote.value.tone === 'over')
    return
  if (!name.value.trim()) {
    nameMissing.value = true
    return
  }
  nameMissing.value = false
  queue.start(name.value.trim())
}

function edit(id: string) {
  const src = queue.source(id)
  if (!src)
    return
  editing.value = { id, src }
  nextTick(() => editor.value?.showModal())
}

function closeEditor() {
  editor.value?.close()
  if (editing.value)
    URL.revokeObjectURL(editing.value.src)
  editing.value = null
}

async function saveCrop(crop: Parameters<typeof queue.setCrop>[1]) {
  if (editing.value)
    await queue.setCrop(editing.value.id, crop)
  closeEditor()
}

function view(photo: GalleryPhoto) {
  viewing.value = photo
  lightbox.value?.showModal()
}

function step(direction: 1 | -1) {
  const list = shown.value
  const index = list.findIndex(photo => photo.id === viewing.value?.id)
  viewing.value = list[(index + direction + list.length) % list.length] ?? null
}

const removeProblem = ref('')

async function remove(photo: GalleryPhoto) {
  removeProblem.value = ''
  try {
    await $fetch(`/api/gallery/${photo.id}`, { method: 'DELETE' })
  }
  catch {
    removeProblem.value = 'That photo couldn’t be removed. Check your connection and try again.'
    return
  }
  const current = gallery.value
  if (current) {
    gallery.value = {
      ...current,
      photos: current.photos.filter(entry => entry.id !== photo.id),
      remaining: current.remaining === null || !photo.mine ? current.remaining : current.remaining + 1,
    }
  }
  lightbox.value?.close()
}

function guardMedia(event: Event) {
  if (event.target instanceof HTMLImageElement)
    event.preventDefault()
}
</script>

<template>
  <main class="album studio" @contextmenu="guardMedia" @dragstart="guardMedia">
    <nav class="studio__nav">
      <NuxtLink to="/album">← Back to the magazine</NuxtLink>
      <a v-if="gallery?.canDownload && photos.length" class="studio-button studio-button--quiet" href="/api/gallery/download" download>Download all ({{ photos.length }})</a>
    </nav>

    <header class="studio__head">
      <p class="studio__kicker">Thursday, 10 December</p>
      <h1>Graduation <em>Day</em></h1>
      <p class="studio__deck">Photos with Daisy from her big day, shared by the people who were there.</p>
    </header>

    <section class="uploader" aria-labelledby="uploader-title">
      <h2 id="uploader-title" class="visually-hidden">Share your photos</h2>
      <p v-if="gallery?.remaining === 0" class="uploader__full">You’ve shared all your photos. Thank you for celebrating Daisy! 💜</p>
      <template v-else>
        <label
          class="uploader__drop"
          :class="{ 'is-dropping': dropping }"
          @dragover.prevent="dropping = true"
          @dragleave="dropping = false"
          @drop.prevent="drop"
        >
          <input ref="picker" class="visually-hidden" type="file" accept="image/*" multiple @change="pick">
          <span class="uploader__icon" aria-hidden="true"><DaisyMark /></span>
          <span class="uploader__cta">Add your photos</span>
          <span class="uploader__hint">Straight from your camera roll, any size. We’ll make them light enough to send.</span>
        </label>

        <div v-if="queue.items.value.length" class="uploader__tray">
          <ul class="tray">
            <li v-for="item in queue.items.value" :key="item.id" class="tray__item" :class="`is-${item.status}`">
              <div class="tray__thumb">
                <img v-if="item.thumb" :src="item.thumb" alt="" draggable="false">
                <span v-else class="tray__placeholder" aria-hidden="true">🖼️</span>
                <span v-if="item.status === 'preparing'" class="tray__badge"><span class="studio-spinner" aria-hidden="true" /> Preparing</span>
                <span v-else-if="item.status === 'waiting'" class="tray__badge">Waiting</span>
                <span v-else-if="item.status === 'uploading'" class="tray__progress" :style="{ '--p': item.progress }"><span>{{ Math.round(item.progress * 100) }}%</span></span>
                <span v-else-if="item.status === 'retrying'" class="tray__badge">Retrying in {{ item.retryIn }}s</span>
                <span v-else-if="item.status === 'done'" class="tray__badge tray__badge--done">✓ Shared</span>
                <span v-else-if="item.status === 'failed'" class="tray__badge tray__badge--failed">Not sent</span>
              </div>
              <p v-if="item.note" class="tray__note">{{ item.note }}</p>
              <div class="tray__actions">
                <button v-if="item.status === 'ready' && item.thumb" type="button" @click="edit(item.id)">{{ item.crop.aspect === 'original' ? 'Crop' : 'Re-crop' }}</button>
                <button v-if="item.status === 'failed' && item.note !== 'This file can’t be read here. Try sharing it as a JPEG.'" type="button" @click="queue.retry(item.id, name.trim())">Retry</button>
                <button v-if="item.status === 'ready' || item.status === 'failed'" type="button" :aria-label="`Remove ${item.fileName}`" @click="queue.remove(item.id)">Remove</button>
              </div>
            </li>
          </ul>

          <div v-if="queue.ready.value.length" class="uploader__send">
            <label class="uploader__name">
              <span>Your name</span>
              <input v-model="name" autocomplete="name" placeholder="So Daisy knows who shared them" :aria-invalid="nameMissing" @input="nameMissing = false">
            </label>
            <p v-if="nameMissing" class="uploader__problem" role="alert">Add your name first, so Daisy knows who shared them.</p>
            <p v-else-if="nameNote.text" class="uploader__problem" aria-live="polite">{{ nameNote.text }}</p>
            <button type="button" class="studio-button" @click="share">
              Share {{ queue.ready.value.length }} photo{{ queue.ready.value.length === 1 ? '' : 's' }} with Daisy
            </button>
          </div>
        </div>
        <p v-if="statusLine" class="uploader__status" role="status" aria-live="polite">
          <span v-if="inFlight && queue.active.value" class="studio-spinner" aria-hidden="true" />{{ statusLine }}
        </p>
      </template>
    </section>

    <section class="gallery" aria-labelledby="gallery-title">
      <h2 id="gallery-title" class="visually-hidden">Everyone’s photos</h2>
      <div v-if="people.length > 1" class="gallery__filters" role="group" aria-label="Show photos from">
        <button type="button" :aria-pressed="filter === null" @click="filter = null">Everyone <span>{{ photos.length }}</span></button>
        <button v-for="[person, count] in people" :key="person" type="button" :aria-pressed="filter === person" @click="filter = person">
          {{ person }} <span>{{ count }}</span>
        </button>
      </div>

      <TransitionGroup v-if="shown.length" tag="ul" name="poof" class="bento">
        <li v-for="(photo, index) in shown" :key="photo.id" class="bento__tile" :class="`bento__tile--${shape(photo, index)}`" :style="{ '--tilt': `${[-1.6, 1.2, -0.6, 1.8, -1.1, 0.7][index % 6]}deg` }">
          <button type="button" class="bento__open" :aria-label="`Open photo shared by ${photo.name}`" @click="view(photo)">
            <img :src="photo.src" :srcset="photo.srcset" sizes="(min-width: 900px) 33vw, 50vw" :width="photo.width" :height="photo.height" alt="" loading="lazy" decoding="async" draggable="false">
          </button>
          <span class="bento__by">{{ photo.name }}</span>
        </li>
      </TransitionGroup>
      <p v-else class="gallery__empty">No photos yet. Be the first to share one from the big day. 🎓</p>
    </section>

    <AlbumControlCenter v-if="viewer.role !== 'guest'" :role="viewer.role" />

    <dialog ref="editor" class="studio-dialog" aria-label="Crop the photo" @close="closeEditor">
      <GalleryCropper
        v-if="editing"
        :src="editing.src"
        :width="queue.items.value.find(item => item.id === editing?.id)?.width ?? 1"
        :height="queue.items.value.find(item => item.id === editing?.id)?.height ?? 1"
        :crop="queue.items.value.find(item => item.id === editing?.id)?.crop ?? { aspect: 'original', zoom: 1, x: 0.5, y: 0.5 }"
        @save="saveCrop"
        @cancel="closeEditor"
      />
    </dialog>

    <dialog ref="lightbox" class="lightbox" aria-label="Photo" @close="viewing = null; removeProblem = ''" @keydown.left="step(-1)" @keydown.right="step(1)">
      <figure v-if="viewing">
        <img :src="viewing.full" :width="viewing.width" :height="viewing.height" :alt="`A graduation day photo shared by ${viewing.name}`" draggable="false">
        <figcaption>Shared by {{ viewing.name }}</figcaption>
      </figure>
      <p v-if="removeProblem" class="uploader__problem" role="alert">{{ removeProblem }}</p>
      <div class="lightbox__bar">
        <button v-if="shown.length > 1" type="button" aria-label="Previous photo" @click="step(-1)">←</button>
        <button v-if="viewing && (viewing.mine || gallery?.canModerate)" type="button" class="lightbox__remove" @click="viewing && remove(viewing)">Remove</button>
        <a v-if="viewing && gallery?.canDownload" :href="viewing.full.replace(/-1600\.webp$/, '.jpg')" download>Download</a>
        <button type="button" @click="lightbox?.close()">Close</button>
        <button v-if="shown.length > 1" type="button" aria-label="Next photo" @click="step(1)">→</button>
      </div>
    </dialog>
  </main>
</template>
