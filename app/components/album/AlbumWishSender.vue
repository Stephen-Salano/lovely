<script setup lang="ts">
import type { Wish, WishReceipt } from '#shared/types/guests'
import { wishLimits } from '#shared/types/guests'

const props = defineProps<{ guestName: string }>()

const holdMs = 650
const emoji = ['🎓', '💜', '🌼', '🎉', '🥳', '✨', '🥹', '💐']

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const messageField = useTemplateRef<HTMLTextAreaElement>('messageField')
const name = useSenderName(() => props.guestName)
const message = ref('')
const state = ref<'idle' | 'sending' | 'sent'>('idle')
const delivery = ref<WishReceipt['delivery']>('email')
const problem = ref('')
const holding = ref(false)
const hint = ref(false)
const wishes = useNuxtData<Wish[]>('wishes')

const length = computed(() => visibleLength(message.value))
const tooLong = computed(() => length.value > wishLimits.message)
const ready = computed(() => name.value.trim() && message.value.trim() && !tooLong.value && state.value !== 'sending')

let holdTimer: ReturnType<typeof setTimeout> | undefined
let hintTimer: ReturnType<typeof setTimeout> | undefined
let opened = false
let wishKey = crypto.randomUUID()

function open() {
  clearTimeout(holdTimer)
  clearTimeout(hintTimer)
  holding.value = false
  hint.value = false
  if (state.value === 'sent') {
    state.value = 'idle'
    message.value = ''
  }
  problem.value = ''
  dialog.value?.showModal()
  navigator.vibrate?.(12)
  nextTick(() => (name.value ? messageField.value : dialog.value?.querySelector('input'))?.focus())
}

function startHold(event: PointerEvent) {
  if (event.button > 0)
    return
  opened = false
  holding.value = true
  holdTimer = setTimeout(() => {
    opened = true
    open()
  }, holdMs)
}

function endHold() {
  if (!holding.value)
    return
  clearTimeout(holdTimer)
  holding.value = false
  if (opened)
    return
  // A quick tap: show the hint, and let a second tap open it too.
  if (hint.value) {
    open()
    return
  }
  hint.value = true
  hintTimer = setTimeout(() => { hint.value = false }, 2600)
}

function onClick(event: MouseEvent) {
  // Keyboard activation (Enter or Space) arrives as a click with no pointer position.
  if (event.detail === 0)
    open()
}

function addEmoji(symbol: string) {
  const field = messageField.value
  if (!field) {
    message.value += symbol
    return
  }
  const start = field.selectionStart ?? message.value.length
  const end = field.selectionEnd ?? start
  message.value = message.value.slice(0, start) + symbol + message.value.slice(end)
  nextTick(() => {
    field.focus()
    field.setSelectionRange(start + symbol.length, start + symbol.length)
  })
}

async function send() {
  if (!ready.value)
    return
  state.value = 'sending'
  problem.value = ''
  try {
    const receipt = await $fetch<WishReceipt>('/api/wishes', {
      method: 'POST',
      body: { name: name.value, message: message.value, key: wishKey },
      retry: 2,
      retryDelay: 800,
    })
    delivery.value = receipt.delivery
    wishes.data.value = [receipt.wish, ...(wishes.data.value ?? []).filter(wish => wish.id !== receipt.wish.id)]
    state.value = 'sent'
    wishKey = crypto.randomUUID()
  }
  catch (error) {
    state.value = 'idle'
    const status = error && typeof error === 'object' && 'statusCode' in error ? error.statusCode : 0
    const reason = error && typeof error === 'object' && 'statusMessage' in error && typeof error.statusMessage === 'string' ? error.statusMessage : ''
    problem.value = status === 422 || status === 429 ? reason : 'Your wish didn’t go through. Check your connection and try again — your message is still here.'
  }
}

function close() {
  dialog.value?.close()
}

onBeforeUnmount(() => {
  clearTimeout(holdTimer)
  clearTimeout(hintTimer)
})
</script>

<template>
  <div class="wish-sender">
    <p v-if="hint" class="wish-sender__hint" role="status">Keep holding, or tap again 💜</p>
    <button
      type="button"
      class="wish-sender__button"
      :class="{ 'is-holding': holding }"
      aria-haspopup="dialog"
      @pointerdown="startHold"
      @pointerup="endHold"
      @pointerleave="endHold"
      @pointercancel="endHold"
      @click="onClick"
      @contextmenu.prevent
    >
      <span class="wish-sender__ring" aria-hidden="true">
        <svg viewBox="0 0 48 48"><circle class="wish-sender__track" cx="24" cy="24" r="21" /><circle class="wish-sender__fill" cx="24" cy="24" r="21" pathLength="1" /></svg>
        <DaisyMark />
      </span>
      <span class="wish-sender__label">Hold to congratulate <em>Daisy</em></span>
    </button>

    <dialog ref="dialog" class="wish-card" aria-labelledby="wish-title" @close="state === 'sent' && (message = '')">
      <form v-if="state !== 'sent'" method="dialog" class="wish-card__form" @submit.prevent="send">
        <p class="wish-card__kicker">The Graduation Issue</p>
        <h2 id="wish-title">A wish for <em>Daisy</em></h2>

        <label class="wish-card__field">
          <span>Your name</span>
          <input v-model="name" name="name" autocomplete="name" :maxlength="wishLimits.name * 4" required placeholder="So Daisy knows it’s you" :disabled="state === 'sending'">
        </label>

        <label class="wish-card__field wish-card__field--note">
          <span>Your message</span>
          <textarea
            ref="messageField"
            v-model="message"
            name="message"
            rows="4"
            required
            placeholder="Congratulations, graduate! 🎓"
            :disabled="state === 'sending'"
            :aria-invalid="tooLong"
            aria-describedby="wish-count"
          />
        </label>
        <div class="wish-card__tools">
          <div class="wish-card__emoji" role="group" aria-label="Add an emoji">
            <button v-for="symbol in emoji" :key="symbol" type="button" :disabled="state === 'sending'" @click="addEmoji(symbol)">{{ symbol }}</button>
          </div>
          <span id="wish-count" class="wish-card__count" :class="{ 'is-over': tooLong }">{{ length }} / {{ wishLimits.message }}</span>
        </div>

        <p v-if="problem" class="wish-card__problem" role="alert">{{ problem }}</p>

        <div class="wish-card__actions">
          <button type="button" class="wish-card__cancel" @click="close">Not now</button>
          <button type="submit" class="wish-card__send" :disabled="!ready" :aria-busy="state === 'sending'">
            <span v-if="state === 'sending'" class="wish-card__spinner" aria-hidden="true" />
            {{ state === 'sending' ? 'Sending…' : 'Send my wish' }}
          </button>
        </div>
      </form>

      <div v-else class="wish-card__sent" role="status">
        <span class="wish-card__envelope" aria-hidden="true">💌</span>
        <h2>Sent with love</h2>
        <p v-if="delivery === 'email'">Your wish is on Daisy’s wall, and she’ll get it by email in a moment. You don’t need to wait here.</p>
        <p v-else>Your wish is on Daisy’s wall for her to read.</p>
        <button type="button" class="wish-card__send" @click="close">Back to the magazine</button>
      </div>
    </dialog>
  </div>
</template>
