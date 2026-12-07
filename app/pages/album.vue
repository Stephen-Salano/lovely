<script setup lang="ts">
import type { AlbumContent } from '#shared/types/album'
import type { Viewer } from '#shared/types/guests'
import '@fontsource/inspiration/latin-400.css'
import '@fontsource/inter/latin-800.css'
import '@fontsource-variable/caveat/wght.css'
import '@fontsource-variable/dancing-script/wght.css'
import '~/assets/css/album.css'

useSeoMeta({ title: 'My Daisy · The Graduation Issue', robots: 'noindex, nofollow' })

const { data: album, error } = await useFetch<AlbumContent & { viewer: Viewer }>('/api/album/content', {
  key: 'graduation-album',
})
if (error.value) {
  throw createError({
    statusCode: error.value.statusCode || 500,
    statusMessage: error.value.statusCode === 503 ? 'The album is still being prepared' : 'The album could not be opened',
  })
}

const root = useTemplateRef<HTMLElement>('root')
useReveal(root)

function guardMedia(event: Event) {
  if (event.target instanceof HTMLImageElement || event.target instanceof HTMLVideoElement)
    event.preventDefault()
}
</script>

<template>
  <main v-if="album" ref="root" class="album" @contextmenu="guardMedia" @dragstart="guardMedia">
    <div class="album__progress" aria-hidden="true" />
    <span class="album__progress-daisy" aria-hidden="true"><DaisyMark /></span>
    <AlbumCover :slides="album.cover" />
    <AlbumEnvelope :photo="album.envelope" />
    <AlbumGreeting :photo="album.sunset" />
    <AlbumContents />
    <AlbumCalendar />
    <AlbumReflections :reflections="album.reflections" />
    <AlbumInterlude />
    <AlbumMarquee :photo="album.kiss" />
    <AlbumHerWorld :world="album.world" />
    <AlbumTenThings :things="album.tenThings" />
    <AlbumGlance :tiles="album.glance" />
    <AlbumGraduates :graduates="album.graduates" :can-edit-family="album.viewer.role !== 'guest'" />
    <AlbumGalleryInvite />
    <AlbumWishes :viewer="album.viewer" />
    <AlbumFooter :ending="album.ending" :role="album.viewer.role" />
    <AlbumWishSender v-if="album.viewer.role !== 'recipient'" :guest-name="album.viewer.name" />
    <AlbumConfetti />
    <AlbumControlCenter v-if="album.viewer.role !== 'guest'" :role="album.viewer.role" />
    <AlbumGreetingNote v-if="album.greeting" :paragraphs="album.greeting" :role="album.viewer.role" />
  </main>
</template>
