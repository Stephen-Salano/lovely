<script setup lang="ts">
import type { Viewer, Wish } from '#shared/types/guests'

const props = defineProps<{ viewer: Viewer }>()

const { data: wishes, refresh } = await useFetch<Wish[]>('/api/wishes', { key: 'wishes', default: () => [] })
useLiveRefresh(refresh)
// A wish the viewer just sent waits here until they close the card, so they get to watch it land.
const held = useState<string[]>('wishes-held', () => [])
const shown = computed(() => wishes.value.filter(wish => !held.value.includes(wish.id)))

/*
 * Wishes that arrive while the wall is off screen: a little pill at the top says so,
 * and takes you there. Your own wishes don't count; you already know about those.
 */
const wall = useTemplateRef<HTMLElement>('wall')
// Your own wish, after the card closes: it waits until the wall is on screen, then poofs in.
const sentWaiting = useState('wishes-sent-waiting', () => false)
const ownWaiting = ref(false)
let landTimer: ReturnType<typeof setTimeout> | undefined
let ownTimer: ReturnType<typeof setTimeout> | undefined

function land() {
  clearTimeout(landTimer)
  clearTimeout(ownTimer)
  ownWaiting.value = false
  landTimer = setTimeout(() => {
    held.value = []
    sentWaiting.value = false
  }, 250)
}

watch(sentWaiting, (waiting) => {
  if (!waiting)
    return
  if (wallInView)
    return land()
  // Not near the wall: leave the page where it is, and say where the wish went.
  ownWaiting.value = true
  clearTimeout(ownTimer)
  ownTimer = setTimeout(() => {
    ownWaiting.value = false
  }, 12_000)
})
const known = new Set<string>()
const unseen = ref(0)
let wallInView = false
let watcher: IntersectionObserver | undefined

watch(shown, (list) => {
  const fresh = list.filter(wish => !known.has(wish.id))
  fresh.forEach(wish => known.add(wish.id))
  if (!import.meta.client || wallInView)
    return
  unseen.value += fresh.filter(wish => !wish.mine).length
})

onMounted(() => {
  shown.value.forEach(wish => known.add(wish.id))
  if (!wall.value)
    return
  watcher = new IntersectionObserver(([entry]) => {
    wallInView = !!entry?.isIntersecting
    if (wallInView) {
      unseen.value = 0
      if (sentWaiting.value)
        land()
    }
  }, { threshold: 0.15 })
  watcher.observe(wall.value)
})

onBeforeUnmount(() => {
  watcher?.disconnect()
  clearTimeout(landTimer)
  clearTimeout(ownTimer)
})

function goToWall() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  wall.value?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  unseen.value = 0
  ownWaiting.value = false
}
const moderator = computed(() => props.viewer.role !== 'guest')
const removing = ref<string | null>(null)

const tones = ['blush', 'lavender', 'peach', 'cream'] as const
const tilt = (index: number) => [-2.2, 1.6, -0.8, 2.4, -1.4, 0.9][index % 6]

function when(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

async function remove(wish: Wish) {
  removing.value = wish.id
  try {
    await $fetch(`/api/wishes/${wish.id}`, { method: 'DELETE' })
    wishes.value = wishes.value.filter(entry => entry.id !== wish.id)
  }
  catch {
    // The note stays; a second tap tries again.
  }
  finally {
    removing.value = null
  }
}
</script>

<template>
  <section id="wishes" ref="wall" class="wishes" aria-labelledby="wishes-title">
    <Teleport to="body">
      <Transition name="wish-nudge" type="transition" mode="out-in">
        <button v-if="ownWaiting" key="own" type="button" class="wish-nudge" @click="goToWall">
          <span aria-hidden="true">💌</span> Your wish is on the wall <span class="wish-nudge__go">See it</span>
        </button>
        <button v-else-if="unseen" key="new" type="button" class="wish-nudge" @click="goToWall">
          <span aria-hidden="true">💌</span> {{ unseen }} new wish{{ unseen === 1 ? '' : 'es' }} for Daisy
        </button>
      </Transition>
    </Teleport>
    <span class="visually-hidden" aria-live="polite">{{ ownWaiting ? 'Your wish is on the wall.' : unseen ? `${unseen} new wish${unseen === 1 ? '' : 'es'} for Daisy` : '' }}</span>
    <header class="wishes__head" data-reveal>
      <p class="wishes__kicker">Letters to the editor</p>
      <h2 id="wishes-title">Wishes for <em>Daisy</em></h2>
      <p v-if="viewer.role !== 'recipient'" class="wishes__deck">Hold the little daisy button to add yours. 💜</p>
      <p v-else class="wishes__deck">Congratulations from everyone who came along.</p>
    </header>

    <TransitionGroup v-if="shown.length" tag="ul" name="poof" class="wishes__wall">
      <li
        v-for="(wish, index) in shown"
        :key="wish.id"
        class="wish-note"
        :class="[`wish-note--${tones[index % tones.length]}`, { 'wish-note--wide': wish.message.length > 140 }]"
        :style="{ '--tilt': `${tilt(index)}deg` }"
      >
        <p class="wish-note__message">{{ wish.message }}</p>
        <p class="wish-note__by">— {{ wish.name }}<span>{{ when(wish.createdAt) }}</span></p>
        <button
          v-if="moderator || wish.mine"
          type="button"
          class="wish-note__remove"
          :disabled="removing === wish.id"
          :aria-label="`Remove the wish from ${wish.name}`"
          @click="remove(wish)"
        >
          ×
        </button>
      </li>
    </TransitionGroup>
    <p v-else class="wishes__empty" data-reveal>The first wishes will land here on graduation day. 🌼</p>
  </section>
</template>
