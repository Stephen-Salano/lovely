<script setup lang="ts">
/*
 * One celebratory burst: lavender, pink and gold paper plus a few daisies, falling once.
 * Nothing is drawn with reduced motion; the pieces are removed when they land.
 */
interface Piece { id: number, x: number, drift: number, spin: number, delay: number, duration: number, size: number, kind: 'paper' | 'ribbon' | 'daisy', color: string }

const bursts = useConfetti()
const pieces = ref<Piece[]>([])
const colors = ['#c9b8ec', '#e0569a', '#f6c46a', '#f8c8dc', '#a98be0', '#fbd9c4']
let next = 0
let timer: ReturnType<typeof setTimeout> | undefined

watch(bursts, () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  const count = window.innerWidth < 600 ? 60 : 110
  pieces.value = Array.from({ length: count }, (_, index): Piece => ({
    id: next++,
    x: Math.random() * 100,
    drift: Math.round(Math.random() * 160 - 80),
    spin: Math.round(Math.random() * 900 + 360) * (Math.random() < 0.5 ? -1 : 1),
    delay: Math.round(Math.random() * 500),
    duration: Math.round(2200 + Math.random() * 1600),
    size: Math.round(7 + Math.random() * 8),
    kind: index % 9 === 0 ? 'daisy' : index % 3 === 0 ? 'ribbon' : 'paper',
    color: colors[index % colors.length] ?? '#c9b8ec',
  }))
  clearTimeout(timer)
  timer = setTimeout(() => {
    pieces.value = []
  }, 4500)
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div v-if="pieces.length" class="confetti" aria-hidden="true">
    <span
      v-for="piece in pieces"
      :key="piece.id"
      class="confetti__piece"
      :class="`confetti__piece--${piece.kind}`"
      :style="{
        left: `${piece.x}%`,
        '--drift': `${piece.drift}px`,
        '--spin': `${piece.spin}deg`,
        '--size': `${piece.size}px`,
        '--color': piece.color,
        animationDelay: `${piece.delay}ms`,
        animationDuration: `${piece.duration}ms`,
      }"
    >
      <DaisyMark v-if="piece.kind === 'daisy'" />
    </span>
  </div>
</template>
