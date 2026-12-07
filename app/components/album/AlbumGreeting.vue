<script setup lang="ts">
import type { AlbumPhoto } from '#shared/types/album'
import { ink } from '#shared/utils/ink'

defineProps<{ photo: AlbumPhoto }>()
const greeting = [ink('[de:Herzlichen Glückwunsch!|Congratulations!]')]
</script>

<template>
  <section class="greeting-spread" aria-label="Congratulations">
    <div class="greeting-spread__frame">
      <img
        class="greeting-spread__photo"
        :src="photo.src"
        :srcset="photo.srcset"
        sizes="100vw"
        :width="photo.width"
        :height="photo.height"
        :alt="photo.alt"
        loading="lazy"
        decoding="async"
        draggable="false"
      >
    </div>
    <div class="greeting-spread__words">
      <InkText class="greeting-spread__script" :paragraphs="greeting" />
      <p class="greeting-spread__small" data-reveal>Congratulations, graduate. The day is yours.</p>
    </div>
  </section>
</template>
