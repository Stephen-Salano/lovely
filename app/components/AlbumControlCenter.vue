<script setup lang="ts">
import type { AlbumRole } from '#shared/types/guests'

/*
 * A small floating menu for Stephen and Daisy: the places they visit often, without
 * scrolling to the footer. It uses the browser's popover, so tapping outside or pressing
 * Escape closes it, and it works the same on every page.
 */
const props = defineProps<{ role: AlbumRole }>()

const route = useRoute()
const greeting = useGreetingNote()
const panel = useTemplateRef<HTMLElement>('panel')
const id = useId()
const isOpen = ref(false)

const onAlbum = computed(() => route.path === '/album')

interface Item { label: string, icon: string, to?: string, action?: () => void, show: boolean }
const items = computed<Item[]>(() => [
  { label: onAlbum.value ? 'Back to the cover' : 'The magazine', icon: '📖', to: onAlbum.value ? '/album#top' : '/album', show: true },
  { label: 'Wishes for Daisy', icon: '💌', to: '/album#wishes', show: true },
  { label: 'Graduation Day photos', icon: '📸', to: '/gallery', show: true },
  { label: 'Guests', icon: '🎟️', to: '/guests', show: true },
  { label: 'Edit my words', icon: '✍️', to: '/words', show: props.role === 'owner' },
  { label: 'Daisy’s portrait', icon: '🎓', to: '/manage', show: props.role === 'owner' },
  { label: 'Little numbers', icon: '📊', to: '/stats', show: props.role === 'owner' },
  {
    label: props.role === 'owner' ? 'Preview Daisy’s greeting' : 'Read Salano’s note again',
    icon: '🌼',
    action: () => {
      if (onAlbum.value)
        greeting.value = true
      else
        navigateTo('/album?note=1')
    },
    show: true,
  },
].filter(item => item.show))

function close() {
  panel.value?.hidePopover?.()
}

function run(item: Item) {
  close()
  item.action?.()
}

function onToggle(event: Event) {
  isOpen.value = 'newState' in event && event.newState === 'open'
}

onMounted(() => {
  if (route.query.note === '1') {
    greeting.value = true
    navigateTo({ query: {} }, { replace: true })
  }
})
</script>

<template>
  <div class="control-center">
    <button
      type="button"
      class="control-center__toggle"
      :class="{ 'is-open': isOpen }"
      :popovertarget="`${id}-panel`"
      :aria-expanded="isOpen"
      aria-label="Menu"
    >
      <span class="control-center__bars" aria-hidden="true"><span /><span /><span /></span>
    </button>
    <nav :id="`${id}-panel`" ref="panel" popover="auto" class="control-center__panel" aria-label="Control center" @toggle="onToggle">
      <p class="control-center__hello">Hi {{ role === 'owner' ? 'Stephen' : 'Daisy' }} <DaisyMark /></p>
      <ul>
        <li v-for="item in items" :key="item.label">
          <NuxtLink v-if="item.to" :to="item.to" @click="close">
            <span class="control-center__icon" aria-hidden="true">{{ item.icon }}</span>{{ item.label }}
          </NuxtLink>
          <button v-else type="button" @click="run(item)">
            <span class="control-center__icon" aria-hidden="true">{{ item.icon }}</span>{{ item.label }}
          </button>
        </li>
      </ul>
      <form action="/auth/sign-out" method="post" class="control-center__out">
        <button type="submit"><span class="control-center__icon" aria-hidden="true">👋</span>Sign out</button>
      </form>
    </nav>
  </div>
</template>
