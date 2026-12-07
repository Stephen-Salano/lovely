<script setup lang="ts">
import type { AlbumContent } from '#shared/types/album'

defineProps<{ reflections: AlbumContent['reflections'] }>()
</script>

<template>
  <section id="reflections" class="reflections" aria-labelledby="reflections-title">
    <div class="reflections__photo">
      <img
        :src="reflections.photo.src"
        :srcset="reflections.photo.srcset"
        sizes="100vw"
        :width="reflections.photo.width"
        :height="reflections.photo.height"
        :alt="reflections.photo.alt"
        loading="lazy"
        decoding="async"
        draggable="false"
      >
      <div class="reflections__over">
        <h2 id="reflections-title" data-reveal>Graduation Reflections</h2>
        <p data-reveal>
          Every graduation marks the closing of one chapter and the quiet opening of another.<br>
          This is a moment to pause, look back on the late nights, the laughter and the growing,<br>
          and honor the version of you that carried you here.
        </p>
      </div>
    </div>
    <div class="reflections__essay">
      <p class="reflections__kicker" data-reveal><span class="reflections__drop" aria-hidden="true">M</span>for my Daisy, on her big day</p>
      <InkText :paragraphs="reflections.essay" />
    </div>
  </section>
</template>
