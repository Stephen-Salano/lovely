<script setup lang="ts">
import type { AlbumClip } from '#shared/types/album'

/**
 * A still that comes alive, like a Live Photo: the clip loads only once the frame is mostly on screen,
 * fades in over its own first frame, loops silently, and pauses when scrolled away. No controls.
 */
const props = defineProps<{ clip: AlbumClip, sizes?: string }>()
const frame = useTemplateRef<HTMLElement>('frame')
const video = useTemplateRef<HTMLVideoElement>('video')
const source = ref<string>()
const playing = ref(false)
// Within about two screens: fetch the still and start buffering the clip, so it is ready on arrival.
const near = ref(false)
let observer: IntersectionObserver | undefined
let nearby: IntersectionObserver | undefined

function onVisible(visible: boolean) {
  const player = video.value
  if (!player)
    return
  if (!visible) {
    player.pause()
    return
  }
  source.value ??= props.clip.src
  void nextTick(() => player.play().catch(() => { playing.value = false }))
}

onMounted(() => {
  if (!frame.value || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  nearby = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting)
      return
    near.value = true
    source.value ??= props.clip.src
    nearby?.disconnect()
  }, { rootMargin: '200% 0px' })
  nearby.observe(frame.value)
  observer = new IntersectionObserver(([entry]) => onVisible(!!entry?.isIntersecting), { threshold: 0.5 })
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
      :src="source"
      :width="clip.poster.width"
      :height="clip.poster.height"
      muted
      loop
      playsinline
      :preload="near ? 'auto' : 'none'"
      disablepictureinpicture
      disableremoteplayback
      aria-hidden="true"
      tabindex="-1"
      @playing="playing = true"
      @pause="playing = false"
    />
    <span class="live-photo__badge" aria-hidden="true">
      <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.2" /><circle cx="8" cy="8" r="4.6" fill="none" /><circle cx="8" cy="8" r="7" fill="none" stroke-dasharray="1.2 1.6" /></svg>
      Live
    </span>
  </div>
</template>
