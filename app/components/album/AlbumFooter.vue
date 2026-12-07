<script setup lang="ts">
import type { AlbumContent } from '#shared/types/album'
import type { AlbumRole } from '#shared/types/guests'

defineProps<{ ending: AlbumContent['ending'], role: AlbumRole }>()
</script>

<template>
  <footer id="together" class="back-cover">
    <img class="back-cover__backdrop" :src="ending.backdrop.src" :width="ending.backdrop.width" :height="ending.backdrop.height" alt="" loading="lazy" decoding="async" draggable="false">
    <div class="back-cover__print" data-reveal>
      <LivePhoto :clip="ending.clip" sizes="(min-width: 900px) 420px, 76vw" />
      <h2 class="back-cover__words">
        <span class="back-cover__sans">Together,</span>
        <span class="back-cover__script">always</span>
      </h2>
    </div>
    <div class="back-cover__german">
      <InkText :paragraphs="[[{ text: 'Ich liebe dich, meine Daisy.', gloss: 'I love you, my Daisy.' }]]" />
    </div>
    <p class="back-cover__mast">(My <DaisyMark />Daisy) E-MAGAZINE · The Graduation Issue</p>
    <nav class="back-cover__links" aria-label="Album">
      <a href="#top">Back to the cover ↑</a>
      <NuxtLink to="/gallery">Graduation Day photos</NuxtLink>
      <NuxtLink v-if="role !== 'guest'" to="/guests">Guests</NuxtLink>
      <NuxtLink v-if="role === 'owner'" to="/manage">Add or replace Daisy’s photo</NuxtLink>
      <form action="/auth/sign-out" method="post"><button type="submit">Sign out</button></form>
    </nav>
  </footer>
</template>
