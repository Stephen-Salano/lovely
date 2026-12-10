<script setup lang="ts">
import type { AlbumClip } from '#shared/types/album'

/**
 * A still that comes alive, like a Live Photo: the clip fades in over its own first frame, loops
 * silently, and pauses when scrolled away. A Play button appears only when it can't start by itself:
 * the phone refused (battery or data saver), the download failed, or the viewer prefers less motion.
 */
const props = defineProps<{ clip: AlbumClip, sizes?: string }>()
const frame = useTemplateRef<HTMLElement>('frame')
const video = useTemplateRef<HTMLVideoElement>('video')
const playing = ref(false)
const needsTap = ref(false)
const loops = ref(true)
// Within about two screens: fetch the still and start buffering the clip, so it is ready on arrival.
const near = ref(false)
let tapOnly = false
let observer: IntersectionObserver | undefined
let nearby: IntersectionObserver | undefined

function savesData() {
  const connection: unknown = 'connection' in navigator ? navigator.connection : null
  return !!connection && typeof connection === 'object' && 'saveData' in connection && connection.saveData === true
}

// Set on the element instead of bound: a tap must reach play() right away, or phones may refuse it.
function load(player: HTMLVideoElement) {
  if (!player.hasAttribute('src'))
    player.src = props.clip.src
  else if (player.error)
    player.load()
}

async function start() {
  const player = video.value
  if (!player)
    return
  load(player)
  try {
    await player.play()
  }
  catch (error) {
    // Scrolling away before the clip starts also lands here; that is not a failure.
    if (!(error instanceof DOMException && error.name === 'AbortError'))
      onFailed()
  }
}

function onPlaying() {
  playing.value = true
  needsTap.value = tapOnly
}

function onFailed() {
  playing.value = false
  needsTap.value = true
}

onMounted(() => {
  if (!frame.value)
    return
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  tapOnly = reducedMotion || savesData()
  needsTap.value = tapOnly
  // With reduced motion, a tap plays the clip once and the still returns.
  loops.value = !reducedMotion

  nearby = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting)
      return
    near.value = true
    if (!tapOnly && video.value)
      load(video.value)
    nearby?.disconnect()
  }, { rootMargin: '200% 0px' })
  nearby.observe(frame.value)
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting)
      video.value?.pause()
    else if (!tapOnly)
      void start()
  }, { threshold: 0.5 })
  observer.observe(frame.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  nearby?.disconnect()
})
</script>

<template>
  <div ref="frame" class="live-photo" :class="{ 'is-playing': playing }">
    <img
      class="live-photo__still"
      :src="clip.poster.src"
      :width="clip.poster.width"
      :height="clip.poster.height"
      :alt="clip.poster.alt"
      :sizes="sizes"
      :loading="near ? 'eager' : 'lazy'"
      decoding="async"
      draggable="false"
    >
    <video
      ref="video"
      class="live-photo__clip"
      :width="clip.poster.width"
      :height="clip.poster.height"
      muted
      :loop="loops"
      playsinline
      preload="auto"
      disablepictureinpicture
      disableremoteplayback
      aria-hidden="true"
      tabindex="-1"
      @playing="onPlaying"
      @pause="playing = false"
      @error="onFailed"
    />
    <span class="live-photo__badge" aria-hidden="true">
      <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.2" /><circle cx="8" cy="8" r="4.6" fill="none" /><circle cx="8" cy="8" r="7" fill="none" stroke-dasharray="1.2 1.6" /></svg>
      Live
    </span>
    <button v-if="needsTap && !playing" type="button" class="live-photo__play" :aria-label="`Play clip: ${clip.label}`" @click="start">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>
      Play
    </button>
  </div>
</template>
