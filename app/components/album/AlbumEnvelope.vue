<script setup lang="ts">
import type { AlbumPhoto } from '#shared/types/album'

defineProps<{ photo: AlbumPhoto }>()
const badge = 'SCROLL DOWN · KNOW ME BETTER · MEINE DAISY · '
</script>

<template>
  <section id="belongs-to" class="linen-page" aria-label="A note before you begin">
    <div class="keepsake-envelope" data-reveal>
      <div class="keepsake-envelope__back" aria-hidden="true" />
      <figure class="keepsake-envelope__print">
        <img
          :src="photo.src"
          :srcset="photo.srcset"
          sizes="(min-width: 900px) 300px, 56vw"
          :width="photo.width"
          :height="photo.height"
          :alt="photo.alt"
          loading="lazy"
          decoding="async"
          draggable="false"
        >
        <svg class="keepsake-envelope__badge" viewBox="0 0 120 120" aria-hidden="true">
          <defs><path id="badge-ring" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" /></defs>
          <circle cx="60" cy="60" r="56" />
          <text><textPath href="#badge-ring">{{ badge }}</textPath></text>
        </svg>
        <DaisyMark class="keepsake-envelope__badge-daisy" />
      </figure>
      <div class="keepsake-envelope__front" aria-hidden="true" />
      <img class="sticker keepsake-envelope__rainbow" src="/album/rainbow.webp" width="420" height="420" alt="" loading="lazy" draggable="false">
      <img class="sticker keepsake-envelope__star" src="/album/star-sticker.webp" width="360" height="360" alt="A paper star that says: the best is yet to come" loading="lazy" draggable="false">
    </div>
    <img class="sticker linen-page__sparkles" src="/album/sparkles.webp" width="360" height="360" alt="" loading="lazy" draggable="false">
    <p class="linen-page__belongs">This magazine belongs to <DaisyMark />Daisy, like the flower</p>
  </section>
</template>
