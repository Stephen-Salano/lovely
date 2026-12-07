<script setup lang="ts">
import type { AlbumPhoto } from '#shared/types/album'
import { kissBatchLimit } from '#shared/types/guests'

defineProps<{ photo: AlbumPhoto }>()

interface Burst { id: number, x: number, y: number, kind: 'heart' | 'kiss' | 'mwah', drift: number, delay: number }
const bursts = ref<Burst[]>([])
const announce = ref('')
let next = 0
let pressing: ReturnType<typeof setTimeout> | undefined
let touchStart: { x: number, y: number } | undefined
const timers = new Set<ReturnType<typeof setTimeout>>()

function pop(x = 50, y = 50) {
  // One big kiss where the finger is, and a ring of hearts bursting out around it.
  const fresh: Burst[] = [
    // Kept away from the edges so the whole kiss stays on the photo.
    { id: next++, x: Math.min(Math.max(x, 22), 78), y: Math.max(y, 34), kind: 'mwah', drift: 0, delay: 0 },
    ...Array.from({ length: 8 }, (_, index): Burst => ({
      id: next++,
      x,
      y,
      kind: index % 4 === 2 ? 'kiss' : 'heart',
      drift: (index - 3.5) * 34 + Math.round(Math.random() * 20 - 10),
      delay: 120 + index * 60,
    })),
  ]
  bursts.value.push(...fresh)
  announce.value = 'A kiss for Daisy'
  countKiss()
  const timer = setTimeout(() => {
    bursts.value = bursts.value.filter(burst => !fresh.includes(burst))
    timers.delete(timer)
  }, 2300)
  timers.add(timer)
}

// Kisses are counted for Stephen's numbers page, a few at a time, never in the way.
let unsent = 0
let sendTimer: ReturnType<typeof setTimeout> | undefined
function sendKisses() {
  const count = Math.min(unsent, kissBatchLimit)
  unsent = 0
  if (count)
    $fetch('/api/album/kiss', { method: 'POST', body: { count }, keepalive: true }).catch(() => {})
}
function countKiss() {
  unsent += 1
  clearTimeout(sendTimer)
  sendTimer = unsent >= kissBatchLimit ? setTimeout(sendKisses, 0) : setTimeout(sendKisses, 2500)
}

function position(event: PointerEvent | MouseEvent) {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  return [((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100] as const
}

function stopPress() {
  clearTimeout(pressing)
  touchStart = undefined
}

function startPress(event: PointerEvent) {
  stopPress()
  if (event.pointerType !== 'touch')
    return
  touchStart = { x: event.clientX, y: event.clientY }
  const [x, y] = position(event)
  pressing = setTimeout(() => pop(x, y), 420)
}

function trackPress(event: PointerEvent) {
  if (touchStart && Math.hypot(event.clientX - touchStart.x, event.clientY - touchStart.y) > 10)
    stopPress()
}

function click(event: MouseEvent) {
  if (event.detail === 0) {
    pop()
    return
  }
  const [x, y] = position(event)
  pop(x, y)
}

onBeforeUnmount(() => {
  clearTimeout(sendTimer)
  sendKisses()
  stopPress()
  timers.forEach(clearTimeout)
})
</script>

<template>
  <section id="inside-her-world" class="marquee-spread" aria-labelledby="marquee-title">
    <h2 id="marquee-title" class="visually-hidden">Inside Her World</h2>
    <button
      type="button"
      class="marquee-spread__photo"
      aria-label="Send Daisy a kiss"
      @click="click"
      @pointerdown="startPress"
      @pointermove="trackPress"
      @pointerup="stopPress"
      @pointercancel="stopPress"
      @pointerleave="stopPress"
      @contextmenu.prevent
    >
      <img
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
      <span v-for="burst in bursts" :key="burst.id" class="kiss-burst" :class="`kiss-burst--${burst.kind}`" :style="{ left: `${burst.x}%`, top: `${burst.y}%`, '--drift': `${burst.drift}px`, '--delay': `${burst.delay}ms` }" aria-hidden="true">
        <template v-if="burst.kind === 'mwah'"><span class="kiss-burst__lips">💋</span><span class="kiss-burst__word">mwah!</span></template>
        <svg v-else-if="burst.kind === 'heart'" viewBox="0 0 32 32"><path d="M16 28 4 16C-3 8 7 1 16 9c9-8 19-1 12 7Z" /></svg>
        <svg v-else-if="burst.kind === 'kiss'" viewBox="0 0 40 28"><path d="M3 14c6-9 11-11 17-6 6-5 11-3 17 6-6 2-11 9-17 9S9 16 3 14Z" /><path d="M5 14c8 1 22 1 30 0" fill="none" stroke="#0003" stroke-width="1.5" /></svg>
      </span>
      <span class="marquee-spread__hint" aria-hidden="true">Hold for a kiss <span>♥</span></span>
    </button>
    <div class="marquee-spread__track" aria-hidden="true">
      <span v-for="copy in 2" :key="copy">INSIDE HER WORLD · INSIDE HER WORLD · INSIDE HER WORLD · </span>
    </div>
    <span class="visually-hidden" aria-live="polite">{{ announce }}</span>
  </section>
</template>
