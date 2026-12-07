<script setup lang="ts">
import type { DaisyPrint } from '#shared/types/album'
import { daisyPrintLimits } from '#shared/types/album'
import type { Crop } from '~/composables/useUploadQueue'
import '~/assets/css/studio.css'

const props = defineProps<{ prints: DaisyPrint[], canEdit: boolean }>()

const prints = ref<DaisyPrint[]>([...props.prints])
const picker = useTemplateRef<HTMLInputElement>('picker')
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const draft = shallowRef<{ blob: Blob, src: string, width: number, height: number } | null>(null)
const caption = ref('')
const state = ref<'idle' | 'reading' | 'saving'>('idle')
const problem = ref('')
const removing = ref<string | null>(null)

const room = computed(() => props.canEdit && prints.value.length < daisyPrintLimits.count)
const captionNote = computed(() => limitNote(visibleLength(caption.value.trim()), daisyPrintLimits.caption, 'caption'))
const captionTooLong = computed(() => captionNote.value.tone === 'over')

const reason = (failure: unknown) => {
  const status = failure && typeof failure === 'object' && 'statusCode' in failure ? Number(failure.statusCode) : 0
  const message = failure && typeof failure === 'object' && 'statusMessage' in failure && typeof failure.statusMessage === 'string' ? failure.statusMessage : ''
  return status >= 400 && status < 500 && message ? message : 'That didn’t work. Check your connection and try again.'
}

function choose() {
  problem.value = ''
  picker.value?.click()
}

async function picked(event: Event) {
  const file = event.target instanceof HTMLInputElement ? event.target.files?.[0] : undefined
  if (event.target instanceof HTMLInputElement)
    event.target.value = ''
  if (!file)
    return
  state.value = 'reading'
  try {
    const { blob, width, height } = await shrinkPhoto(file)
    draft.value = { blob, src: URL.createObjectURL(blob), width, height }
    caption.value = ''
    dialog.value?.showModal()
  }
  catch {
    problem.value = 'This photo can’t be opened here. Try another one, or share it as a JPEG.'
  }
  finally {
    state.value = 'idle'
  }
}

function closeDialog() {
  dialog.value?.close()
}

function onClosed() {
  if (draft.value)
    URL.revokeObjectURL(draft.value.src)
  draft.value = null
  if (state.value !== 'saving')
    problem.value = ''
}

async function save(crop: Crop) {
  if (!draft.value || state.value === 'saving')
    return
  if (captionTooLong.value)
    return
  if (!caption.value.trim()) {
    problem.value = 'Give it a little caption first, like “With Mum & Dad”.'
    return
  }
  state.value = 'saving'
  problem.value = ''
  try {
    const body = await cropPhoto(draft.value.blob, crop)
    const result = await $fetch<{ prints: DaisyPrint[] }>('/api/album/prints', {
      method: 'POST',
      body,
      headers: { 'Content-Type': 'image/jpeg', 'X-Caption': encodeURIComponent(caption.value.trim()) },
      retry: 2,
      retryDelay: 1500,
    })
    prints.value = result.prints
    state.value = 'idle'
    closeDialog()
  }
  catch (failure) {
    state.value = 'idle'
    problem.value = reason(failure)
  }
}

async function remove(print: DaisyPrint) {
  removing.value = print.id
  problem.value = ''
  try {
    prints.value = (await $fetch<{ prints: DaisyPrint[] }>(`/api/album/prints/${print.id}`, { method: 'DELETE' })).prints
  }
  catch (failure) {
    problem.value = reason(failure)
  }
  finally {
    removing.value = null
  }
}
</script>

<template>
  <div class="daisy-prints">
    <figure v-for="(print, index) in prints" :key="print.id" class="grad-print" :class="`grad-print--${index + 3}`">
      <img :src="print.src" :srcset="print.srcset" sizes="(min-width: 900px) 18vw, 38vw" :width="print.width" :height="print.height" :alt="print.alt" loading="lazy" decoding="async" draggable="false">
      <figcaption>{{ print.caption }}</figcaption>
      <button
        v-if="canEdit"
        type="button"
        class="grad-print__remove"
        :disabled="removing === print.id"
        :aria-label="`Remove the photo “${print.caption}”`"
        @click="remove(print)"
      >
        ×
      </button>
    </figure>

    <button v-if="room" type="button" class="grad-print grad-print--add" :aria-busy="state === 'reading'" @click="choose">
      <span class="grad-print__plus" aria-hidden="true">
        <span v-if="state === 'reading'" class="studio-spinner" />
        <template v-else>+</template>
      </span>
      <span class="grad-print__hint">{{ prints.length ? 'Add one more' : 'Add a photo with your family' }}</span>
    </button>
    <input ref="picker" class="visually-hidden" type="file" accept="image/*" tabindex="-1" aria-hidden="true" @change="picked">
    <p v-if="problem && !draft" class="grad-print__problem" role="alert">{{ problem }}</p>

    <dialog ref="dialog" class="studio-dialog" aria-label="Frame your photo" @close="onClosed">
      <GalleryCropper
        v-if="draft"
        :src="draft.src"
        :width="draft.width"
        :height="draft.height"
        :crop="{ aspect: '4:5', zoom: 1, x: 0.5, y: 0.5 }"
        only="4:5"
        @save="save"
        @cancel="closeDialog"
      >
        <label class="uploader__name">
          <span>Caption</span>
          <input v-model="caption" maxlength="160" placeholder="With Mum & Dad" :aria-invalid="captionTooLong" :disabled="state === 'saving'">
        </label>
        <p v-if="problem" class="uploader__problem" role="alert">{{ problem }}</p>
        <p v-else-if="captionNote.text" class="uploader__problem" aria-live="polite">{{ captionNote.text }}</p>
        <template #confirm>
          <span v-if="state === 'saving'" class="studio-spinner" aria-hidden="true" />{{ state === 'saving' ? 'Adding…' : 'Add to the page' }}
        </template>
      </GalleryCropper>
    </dialog>
  </div>
</template>
