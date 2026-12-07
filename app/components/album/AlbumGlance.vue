<script setup lang="ts">
import type { GlanceTile } from '#shared/types/album'

defineProps<{ tiles: GlanceTile[] }>()
</script>

<template>
  <section id="a-year-at-a-glance" class="glance" aria-labelledby="glance-title">
    <header class="glance__head">
      <h2 id="glance-title" data-reveal>A Year <em>at a</em> Glance</h2>
      <p data-reveal>Movie nights, a wedding, late calls and very serious naps.</p>
    </header>
    <ul class="glance__grid">
      <li v-for="(tile, index) in tiles" :key="tile.photo.src" class="glance__tile" :class="`glance__tile--${tile.shape}`" data-reveal :style="{ '--i': index % 4 }">
        <LivePhoto v-if="tile.clip" :clip="tile.clip" sizes="(min-width: 900px) 25vw, 50vw" />
        <img v-else :src="tile.photo.src" :srcset="tile.photo.srcset" sizes="(min-width: 900px) 25vw, 50vw" :width="tile.photo.width" :height="tile.photo.height" :alt="tile.photo.alt" loading="lazy" decoding="async" draggable="false">
        <span v-if="tile.note" class="glance__note">{{ tile.note }}</span>
      </li>
    </ul>
    <p class="glance__script" aria-hidden="true">Graduate never looked better</p>
  </section>
</template>
