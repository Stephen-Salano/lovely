<script setup lang="ts">
import type { Crop, CropAspect } from '~/composables/useUploadQueue'

const props = defineProps<{ src: string, width: number, height: number, crop: Crop, only?: CropAspect }>()
const emit = defineEmits<{ save: [crop: Crop], cancel: [] }>()

const aspects = ([
  { value: 'original', label: 'Whole photo' },
  { value: '4:5', label: 'Portrait' },
  { value: '1:1', label: 'Square' },
  { value: '16:9', label: 'Wide' },
] satisfies { value: CropAspect, label: string }[]).filter(aspect => !props.only || aspect.value === props.only)

const draft = reactive<Crop>({ ...props.crop, ...(props.only ? { aspect: props.only } : {}) })
const frame = useTemplateRef<HTMLElement>('frame')
const region = computed(() => cropRegion(props.width, props.height, draft))
const frameAspect = computed(() => draft.aspect === 'original' ? props.width / props.height : aspectRatio[draft.aspect])

// The photo inside the frame: scaled so the crop region fills it, then shifted into place.
const imageStyle = computed(() => ({
  width: `${100 / region.value.w}%`,
  height: `${100 / region.value.h}%`,
  left: `${(-region.value.x / region.value.w) * 100}%`,
  top: `${(-region.value.y / region.value.h) * 100}%`,
}))

let drag: { x: number, y: number, startX: number, startY: number, id: number } | undefined

function onPointerDown(event: PointerEvent) {
  if (draft.aspect === 'original' || !(event.currentTarget instanceof HTMLElement))
    return
  event.currentTarget.setPointerCapture(event.pointerId)
  drag = { x: event.clientX, y: event.clientY, startX: draft.x, startY: draft.y, id: event.pointerId }
}

function onPointerMove(event: PointerEvent) {
  const box = frame.value?.getBoundingClientRect()
  if (!drag || drag.id !== event.pointerId || !box)
    return
  // Dragging the photo moves it with the finger, so the crop moves the other way.
  const spareX = box.width / region.value.w - box.width
  const spareY = box.height / region.value.h - box.height
  const clamp = (value: number) => Math.min(1, Math.max(0, value))
  if (spareX > 0)
    draft.x = clamp(drag.startX - (event.clientX - drag.x) / spareX)
  if (spareY > 0)
    draft.y = clamp(drag.startY - (event.clientY - drag.y) / spareY)
}

function onPointerUp() {
  drag = undefined
}

function nudge(event: KeyboardEvent) {
  const step = 0.04
  const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
  const move = moves[event.key]
  if (!move || draft.aspect === 'original')
    return
  event.preventDefault()
  draft.x = Math.min(1, Math.max(0, draft.x + move[0]))
  draft.y = Math.min(1, Math.max(0, draft.y + move[1]))
}

function choose(aspect: CropAspect) {
  Object.assign(draft, { aspect, zoom: 1, x: 0.5, y: 0.5 })
}
</script>

<template>
  <div class="cropper">
    <slot />
    <div class="cropper__stage">
      <div
        ref="frame"
        class="cropper__frame"
        :class="{ 'is-movable': draft.aspect !== 'original' }"
        :style="{ aspectRatio: String(frameAspect), '--ratio': frameAspect }"
        tabindex="0"
        role="img"
        :aria-label="draft.aspect === 'original' ? 'The whole photo' : 'Crop preview. Drag, or use the arrow keys, to move the photo.'"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @keydown="nudge"
      >
        <img :src="src" alt="" :style="imageStyle" draggable="false">
        <span v-if="draft.aspect !== 'original'" class="cropper__grid" aria-hidden="true" />
      </div>
    </div>

    <div v-if="aspects.length > 1" class="cropper__aspects" role="radiogroup" aria-label="Shape">
      <button
        v-for="aspect in aspects"
        :key="aspect.value"
        type="button"
        role="radio"
        :aria-checked="draft.aspect === aspect.value"
        @click="choose(aspect.value)"
      >
        {{ aspect.label }}
      </button>
    </div>
    <label v-if="draft.aspect !== 'original'" class="cropper__zoom">
      Zoom <input v-model.number="draft.zoom" type="range" min="1" max="3" step="0.02">
    </label>
    <p class="cropper__tip">{{ draft.aspect === 'original' ? 'The whole photo will be shared, nothing cut off.' : 'Drag the photo to choose what’s in the frame.' }}</p>

    <div class="cropper__actions">
      <button type="button" class="studio-button studio-button--quiet" @click="emit('cancel')">Cancel</button>
      <button type="button" class="studio-button" @click="emit('save', { ...draft })"><slot name="confirm">Use this</slot></button>
    </div>
  </div>
</template>
