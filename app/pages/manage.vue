<script setup lang="ts">
import type { AlbumPhoto } from '#shared/types/album'
import '~/assets/css/manage.css'

useSeoMeta({ title: 'Daisy’s graduation photo', robots: 'noindex, nofollow' })

const { data, error } = await useFetch<{ photo: AlbumPhoto | null }>('/api/album/graduation')
if (error.value)
  throw createError({ statusCode: error.value.statusCode || 500, statusMessage: 'Photo manager unavailable' })

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const image = shallowRef<HTMLImageElement>()
const horizontal = ref(50)
const vertical = ref(50)
const zoom = ref(1)
const publishing = ref(false)
const reading = ref(false)
const problem = ref('')
const status = ref('')
let selection = 0

async function choosePhoto(event: Event) {
  if (!(event.target instanceof HTMLInputElement))
    return
  const file = event.target.files?.[0]
  if (!file)
    return
  event.target.value = ''
  const current = ++selection
  image.value = undefined
  problem.value = ''
  status.value = ''
  if (file.size > 32 * 1024 * 1024) {
    problem.value = 'Choose a photo smaller than 32 MB.'
    return
  }

  reading.value = true
  const url = URL.createObjectURL(file)
  try {
    const source = new Image()
    source.src = url
    await source.decode()
    if (current === selection) {
      horizontal.value = 50
      vertical.value = 50
      zoom.value = 1
      image.value = source
    }
  }
  catch {
    if (current === selection)
      problem.value = 'This photo could not be opened. Try choosing a JPEG or PNG.'
  }
  finally {
    if (current === selection)
      reading.value = false
    URL.revokeObjectURL(url)
  }
}

watch([image, horizontal, vertical, zoom], () => {
  const source = image.value
  const context = canvas.value?.getContext('2d')
  if (!source || !context)
    return
  const scale = Math.max(graduationPhotoWidth / source.naturalWidth, graduationPhotoHeight / source.naturalHeight) * zoom.value
  const width = source.naturalWidth * scale
  const height = source.naturalHeight * scale
  const x = (graduationPhotoWidth - width) * horizontal.value / 100
  const y = (graduationPhotoHeight - height) * vertical.value / 100
  context.fillStyle = '#fff'
  context.fillRect(0, 0, graduationPhotoWidth, graduationPhotoHeight)
  context.drawImage(source, x, y, width, height)
}, { flush: 'post' })

async function publishPhoto() {
  const preview = canvas.value
  if (!preview || !image.value || publishing.value)
    return
  publishing.value = true
  problem.value = ''
  status.value = ''

  try {
    const jpeg = await new Promise<Blob | null>(resolve => preview.toBlob(resolve, 'image/jpeg', 0.88))
    if (!jpeg || jpeg.size > graduationPhotoLimit) {
      problem.value = 'This crop is too large to publish. Try a different photo.'
      return
    }
    data.value = await $fetch('/api/album/graduation', {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg' },
      body: jpeg,
    })
    clearNuxtData('graduation-album')
    image.value = undefined
    status.value = 'Published. Daisy’s frame has been updated.'
  }
  catch {
    problem.value = 'The photo couldn’t be published. Your crop is still here; try again.'
  }
  finally {
    publishing.value = false
  }
}
</script>

<template>
  <main class="album-page photo-manager">
    <NuxtLink to="/album#graduates">← Back to the graduates</NuxtLink>
    <div class="album-page__heading">
      <p class="album-folio">The big day</p>
      <h1>Daisy’s <em>graduation photo</em></h1>
      <p>Choose a photo from your camera or library, adjust the crop, then publish it to Daisy’s frame.</p>
    </div>

    <form class="photo-manager__spread" @submit.prevent="publishPhoto">
      <figure class="snapshot photo-manager__print">
        <canvas
          v-show="image"
          ref="canvas"
          :width="graduationPhotoWidth"
          :height="graduationPhotoHeight"
          role="img"
          aria-label="Preview of the selected crop"
        />
        <img v-if="!image && data?.photo" :src="data.photo.src" :width="data.photo.width" :height="data.photo.height" :alt="data.photo.alt">
        <div v-else-if="!image" class="graduate-frames__reserved">
          <img src="/daisy.svg" width="44" height="44" alt="">
          <span>Reserved for my favorite graduate</span>
        </div>
        <figcaption>{{ image ? 'Preview of Daisy’s frame' : 'Daisy’s frame' }}</figcaption>
      </figure>

      <div class="photo-manager__controls">
        <input id="graduation-file" class="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" :disabled="publishing" @change="choosePhoto">
        <label for="graduation-file" class="photo-manager__choose">{{ image ? 'Choose a different photo' : 'Choose a photo' }}</label>
        <fieldset v-if="image" :disabled="publishing">
          <legend>Adjust the crop</legend>
          <label>Zoom <input v-model.number="zoom" type="range" min="1" max="2.5" step="0.05"></label>
          <label>Left to right <input v-model.number="horizontal" type="range" min="0" max="100"></label>
          <label>Top to bottom <input v-model.number="vertical" type="range" min="0" max="100"></label>
        </fieldset>
        <p v-if="reading" role="status">Opening the photo…</p>
        <p v-if="problem" role="alert">{{ problem }}</p>
        <p v-if="status" role="status">{{ status }}</p>
        <button type="submit" :disabled="!image || publishing">{{ publishing ? 'Publishing…' : 'Publish photo' }}</button>
      </div>
    </form>
  </main>
</template>
