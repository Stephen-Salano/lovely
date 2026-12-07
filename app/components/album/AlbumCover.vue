<script setup lang="ts">
import type { CoverSlide } from '#shared/types/album'

const props = defineProps<{ slides: CoverSlide[] }>()
const title = 'GRADUATE'
const active = ref(0)
const cover = useTemplateRef<HTMLElement>('cover')
const hold = 7000
const titleStyle = computed(() => {
  const slide = props.slides[active.value]
  return slide ? { '--title-top-narrow': slide.titleTop.narrow, '--title-top-wide': slide.titleTop.wide, '--title-top-landscape': slide.landscape.titleTop } : {}
})
let timer: ReturnType<typeof setInterval> | undefined
let observer: IntersectionObserver | undefined
let visible = true

function advance() {
  if (visible && document.visibilityState === 'visible')
    active.value = (active.value + 1) % props.slides.length
}

onMounted(() => {
  if (props.slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  timer = setInterval(advance, hold)
  if (cover.value) {
    observer = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting }, { threshold: 0.25 })
    observer.observe(cover.value)
  }
})

onBeforeUnmount(() => {
  clearInterval(timer)
  observer?.disconnect()
})
</script>

<template>
  <header id="top" ref="cover" class="cover-issue" :style="titleStyle">
    <div
      v-for="(slide, index) in slides"
      :key="slide.photo.src"
      class="cover-issue__slide"
      :class="{ 'is-active': index === active }"
      :style="{ '--focus-narrow': slide.focus.narrow, '--focus-wide': slide.focus.wide, '--drop': slide.landscape.drop, '--zoom': slide.landscape.zoom }"
      :aria-hidden="index !== active"
    >
      <img
        class="cover-issue__backdrop"
        :src="slide.photo.src"
        :srcset="slide.photo.srcset"
        sizes="30vw"
        alt=""
        loading="lazy"
        decoding="async"
        draggable="false"
      >
      <img
        class="cover-issue__photo"
        :src="slide.photo.src"
        :srcset="slide.photo.srcset"
        sizes="100vw"
        :width="slide.photo.width"
        :height="slide.photo.height"
        :alt="slide.photo.alt"
        :fetchpriority="index === 0 ? 'high' : 'low'"
        :loading="index === 0 ? 'eager' : 'lazy'"
        decoding="async"
        draggable="false"
      >
    </div>

    <h1 class="cover-issue__title" aria-label="Graduate: the graduation issue for Daisy">
      <span v-for="(letter, index) in title" :key="index" :style="{ '--i': index }" aria-hidden="true">{{ letter }}</span>
    </h1>

    <div
      v-for="(slide, index) in slides"
      :key="`${slide.photo.src}-cut`"
      class="cover-issue__slide cover-issue__slide--front"
      :class="{ 'is-active': index === active }"
      :style="{ '--focus-narrow': slide.focus.narrow, '--focus-wide': slide.focus.wide, '--drop': slide.landscape.drop, '--zoom': slide.landscape.zoom }"
      aria-hidden="true"
    >
      <img
        v-if="slide.cutout"
        class="cover-issue__photo"
        :src="slide.cutout.src"
        :srcset="slide.cutout.srcset"
        sizes="100vw"
        :width="slide.cutout.width"
        :height="slide.cutout.height"
        alt=""
        :fetchpriority="index === 0 ? 'high' : 'low'"
        :loading="index === 0 ? 'eager' : 'lazy'"
        decoding="async"
        draggable="false"
      >
    </div>

    <div class="cover-issue__chrome">
      <p class="cover-issue__tag cover-issue__tag--name">(My <DaisyMark />Daisy)</p>
      <p class="cover-issue__tag cover-issue__tag--mag">e-Magazine</p>

      <p class="cover-issue__dedication" lang="de">Für dich, mit Liebe.</p>

      <div class="cover-issue__edition">
        <p class="cover-issue__issue">The Graduation Issue</p>
        <p>A journey to the gown. This week’s issue features our favorite graduate, Daisy like the flower,<br> filled with love notes, little memories and more!</p>
        <ol class="cover-issue__dots" aria-hidden="true">
          <li v-for="(slide, index) in slides" :key="slide.photo.src" :class="{ 'is-active': index === active }" />
        </ol>
      </div>

      <div class="cover-issue__barcode" aria-hidden="true">
        <svg viewBox="0 0 120 46">
          <rect width="120" height="46" fill="#fff" />
          <g fill="#111">
            <rect v-for="(bar, index) in [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 2, 3, 1]" :key="index" :x="8 + index * 3.4" y="5" :width="bar * 0.75" height="28" />
          </g>
          <text x="60" y="42" text-anchor="middle" font-size="7" font-family="ui-monospace, monospace" fill="#111">10 12 2026 · 0 D41SY</text>
        </svg>
      </div>
    </div>

    <a class="cover-issue__scroll" href="#belongs-to">
      <span>Open the issue</span>
      <svg viewBox="0 0 16 24" aria-hidden="true"><path d="M8 2v19m-6-6 6 6 6-6" /></svg>
    </a>
  </header>
</template>
