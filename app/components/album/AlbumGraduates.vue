<script setup lang="ts">
import type { AlbumContent } from '#shared/types/album'

const props = defineProps<{ graduates: AlbumContent['graduates'], canEditFamily: boolean }>()

/*
 * The first time someone sees Daisy's portrait (each new version, on each device),
 * it develops like a polaroid when it scrolls into view. After that it simply shows.
 */
const portrait = useTemplateRef<HTMLElement>('portrait')
const develop = ref<'idle' | 'waiting' | 'developing'>('idle')
const seenKey = 'lovely-portrait-seen'
let observer: IntersectionObserver | undefined

onMounted(() => {
  const src = props.graduates.daisy?.src
  if (!src || !portrait.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  try {
    if (localStorage.getItem(seenKey) === src)
      return
  }
  catch {
    return
  }
  // Only hide it if it is not already on screen, so nothing ever blinks away.
  const box = portrait.value.getBoundingClientRect()
  if (box.top < window.innerHeight && box.bottom > 0)
    return
  develop.value = 'waiting'
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting || entry.intersectionRatio < 0.55)
      return
    observer?.disconnect()
    develop.value = 'developing'
    try {
      localStorage.setItem(seenKey, src)
    }
    catch {}
  }, { threshold: [0.55] })
  observer.observe(portrait.value)
})

onBeforeUnmount(() => observer?.disconnect())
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
        <div ref="portrait" class="grad-frame__mat" :class="{ 'is-waiting': develop === 'waiting', 'is-developing': develop === 'developing' }">
          <span v-if="develop === 'developing'" class="grad-frame__fresh" aria-hidden="true">Fresh from graduation day ✨</span>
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
    <div class="graduates__family" :class="{ 'graduates__family--both': graduates.daisyFamily.length || canEditFamily }">
      <div class="graduates__side">
        <figure v-for="(photo, index) in graduates.family" :key="photo.src" class="grad-print" :class="`grad-print--${index + 1}`" data-reveal>
          <img :src="photo.src" :srcset="photo.srcset" sizes="(min-width: 900px) 18vw, 38vw" :width="photo.width" :height="photo.height" :alt="photo.alt" loading="lazy" decoding="async" draggable="false">
          <figcaption>{{ photo.caption }}</figcaption>
        </figure>
      </div>
      <AlbumDaisyPrints v-if="graduates.daisyFamily.length || canEditFamily" class="graduates__side" :prints="graduates.daisyFamily" :can-edit="canEditFamily" />
    </div>
    <div class="graduates__german" data-reveal>
      <InkText :paragraphs="[[{ text: 'Ich bin stolz auf dich.', gloss: 'I’m proud of you.' }]]" />
    </div>
  </section>
</template>
