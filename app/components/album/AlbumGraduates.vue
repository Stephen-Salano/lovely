<script setup lang="ts">
import type { AlbumContent } from '#shared/types/album'

defineProps<{ graduates: AlbumContent['graduates'] }>()
</script>

<template>
  <section id="graduates" class="graduates" aria-labelledby="graduates-title">
    <h2 id="graduates-title" class="graduates__title" data-reveal>A Bunch of <em>Graduates</em></h2>
    <svg class="graduates__cap" viewBox="0 0 64 48" aria-hidden="true">
      <path d="M32 6 2 18l30 12 30-12Z" />
      <path d="M14 23v11c0 4 8 8 18 8s18-4 18-8V23l-18 7Z" />
      <g class="graduates__tassel"><path d="M56 20v14" /><circle cx="56" cy="36" r="2.4" /></g>
    </svg>
    <div class="graduates__pair">
      <figure class="grad-frame grad-frame--left" data-reveal>
        <div class="grad-frame__mat">
          <img :src="graduates.stephen.src" :srcset="graduates.stephen.srcset" sizes="(min-width: 900px) 30vw, 44vw" :width="graduates.stephen.width" :height="graduates.stephen.height" :alt="graduates.stephen.alt" loading="lazy" decoding="async" draggable="false">
        </div>
        <figcaption>Stephen</figcaption>
      </figure>
      <figure class="grad-frame grad-frame--right" data-reveal>
        <div class="grad-frame__mat">
          <img v-if="graduates.daisy" :src="graduates.daisy.src" :width="graduates.daisy.width" :height="graduates.daisy.height" :alt="graduates.daisy.alt" loading="lazy" decoding="async" draggable="false">
          <div v-else class="grad-frame__reserved">
            <DaisyMark />
            <p>Reserved for my favorite graduate</p>
            <span>Thursday, 10 December</span>
          </div>
        </div>
        <figcaption><DaisyMark />Daisy</figcaption>
      </figure>
    </div>
    <div class="graduates__family">
      <figure v-for="(photo, index) in graduates.family" :key="photo.src" class="grad-print" :class="`grad-print--${index + 1}`" data-reveal>
        <img :src="photo.src" :srcset="photo.srcset" sizes="(min-width: 900px) 18vw, 38vw" :width="photo.width" :height="photo.height" :alt="photo.alt" loading="lazy" decoding="async" draggable="false">
        <figcaption>{{ photo.caption }}</figcaption>
      </figure>
    </div>
    <div class="graduates__german" data-reveal>
      <InkText :paragraphs="[[{ text: 'Ich bin stolz auf dich.', gloss: 'I’m proud of you.' }]]" />
    </div>
  </section>
</template>
