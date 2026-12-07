<script setup lang="ts">
import type { GalleryList } from '#shared/types/guests'

const { data } = await useFetch<GalleryList>('/api/gallery', { key: 'gallery', lazy: true, server: false })
const preview = computed(() => data.value?.photos.slice(0, 5) ?? [])
</script>

<template>
  <section id="graduation-day" class="day-invite" aria-labelledby="day-invite-title">
    <div class="day-invite__copy" data-reveal>
      <p class="day-invite__kicker">Thursday, 10 December</p>
      <h2 id="day-invite-title">Graduation <em>Day</em></h2>
      <p>Were you there? Share your photos with Daisy, and see everyone else’s.</p>
      <NuxtLink class="day-invite__link" to="/gallery">
        {{ preview.length ? 'Open the gallery' : 'Add the first photos' }} <span aria-hidden="true">↗</span>
      </NuxtLink>
    </div>
    <ul v-if="preview.length" class="day-invite__prints" aria-hidden="true">
      <li v-for="(photo, index) in preview" :key="photo.id" :style="{ '--i': index }">
        <img :src="photo.thumb" :width="photo.width" :height="photo.height" alt="" loading="lazy" decoding="async" draggable="false">
      </li>
    </ul>
  </section>
</template>
