<script setup lang="ts">
import type { InkParagraph } from '#shared/types/album'
import type { AlbumRole } from '#shared/types/guests'

const props = defineProps<{ paragraphs: InkParagraph[], role: AlbumRole }>()

/*
 * Stephen's note, the first thing Daisy sees. A cookie remembers she has read it, so the
 * server leaves it out next time and nothing flashes. She (or Stephen, to preview it) can
 * open it again from the control center.
 */
const greeted = useCookie<string | null>('lovely-greeted', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', secure: true })
const open = useGreetingNote()
if (props.role === 'recipient' && !greeted.value)
  open.value = true

const button = useTemplateRef<HTMLButtonElement>('button')
const paper = useTemplateRef<HTMLElement>('paper')
let returnFocus: Element | null = null

// Set on the server too, so the page underneath never scrolls before the note is read.
useHead({ htmlAttrs: { class: computed(() => open.value ? 'greeting-is-open' : '') } })

watch(open, (value) => {
  if (!import.meta.client)
    return
  if (value) {
    returnFocus = document.activeElement
    nextTick(() => button.value?.focus({ preventScroll: true }))
  }
  else if (returnFocus instanceof HTMLElement) {
    returnFocus.focus({ preventScroll: true })
  }
}, { immediate: true })

const confetti = useConfetti()

function close() {
  if (props.role === 'recipient')
    greeted.value = '1'
  open.value = false
  // The magazine opens with a little celebration.
  confetti.value += 1
}

// Keep Tab inside the note while it is open.
function trap(event: KeyboardEvent) {
  const focusable = paper.value?.querySelectorAll<HTMLElement>('button, [tabindex="0"]')
  if (!focusable?.length)
    return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
}
</script>

<template>
  <Transition name="greeting-note">
    <div v-if="open" class="greeting-note" role="dialog" aria-modal="true" aria-labelledby="greeting-note-title" @keydown.esc="close" @keydown.tab="trap">
      <div ref="paper" class="greeting-note__paper">
        <span class="greeting-note__stamp" aria-hidden="true"><DaisyMark /></span>
        <p class="greeting-note__kicker">{{ role === 'recipient' ? 'Before you turn the page' : 'Preview: what Daisy sees first' }}</p>
        <h2 id="greeting-note-title" class="visually-hidden">A note for Daisy</h2>
        <InkText class="greeting-note__ink" :paragraphs="paragraphs" hand />
        <button ref="button" type="button" class="greeting-note__open" @click="close">
          {{ role === 'recipient' ? 'Open my magazine' : 'Close the preview' }} <span aria-hidden="true">💜</span>
        </button>
      </div>
    </div>
  </Transition>
</template>
