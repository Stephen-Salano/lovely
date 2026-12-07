<script setup lang="ts">
import type { Viewer, Wish } from '#shared/types/guests'

const props = defineProps<{ viewer: Viewer }>()

const { data: wishes } = await useFetch<Wish[]>('/api/wishes', { key: 'wishes', default: () => [] })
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
  <section id="wishes" class="wishes" aria-labelledby="wishes-title">
    <header class="wishes__head" data-reveal>
      <p class="wishes__kicker">Letters to the editor</p>
      <h2 id="wishes-title">Wishes for <em>Daisy</em></h2>
      <p v-if="viewer.role === 'guest'" class="wishes__deck">Hold the little daisy button to add yours. 💜</p>
      <p v-else class="wishes__deck">Congratulations from everyone who came along.</p>
    </header>

    <ul v-if="wishes.length" class="wishes__wall">
      <li
        v-for="(wish, index) in wishes"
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
    </ul>
    <p v-else class="wishes__empty" data-reveal>The first wishes will land here on graduation day. 🌼</p>
  </section>
</template>
