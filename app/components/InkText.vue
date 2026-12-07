<script setup lang="ts">
import type { InkParagraph, InkSegment } from '#shared/types/album'

/**
 * Copy that starts as readable gray and deepens to ink word by word as it scrolls past,
 * with pen marks that draw themselves and German phrases that explain themselves on hover or tap.
 */
const props = defineProps<{ paragraphs: InkParagraph[], hand?: boolean, list?: boolean }>()
const id = useId()

interface Word { text: string, daisy: boolean }

function words(segment: InkSegment): Word[] {
  return (segment.text.match(/\s*\S+\s*/g) ?? []).map(text => ({ text, daisy: /^\s*Daisy\b/.test(text) }))
}

const openGloss = ref<string | null>(null)
function toggleGloss(key: string) {
  openGloss.value = openGloss.value === key ? null : key
}

const tag = computed(() => props.list ? 'ol' : 'div')
</script>

<template>
  <component :is="tag" class="ink" :class="{ 'ink--hand': hand }">
    <component :is="list ? 'li' : 'p'" v-for="(paragraph, p) in paragraphs" :key="p" class="ink__line" data-reveal>
      <span class="ink__body"><template v-for="(segment, s) in paragraph" :key="s">
        <span
          v-if="segment.gloss"
          class="gloss"
          :class="{ 'is-open': openGloss === `${p}-${s}` }"
          lang="de"
          tabindex="0"
          :aria-describedby="`${id}-${p}-${s}`"
          @click="toggleGloss(`${p}-${s}`)"
          @keydown.enter.prevent="toggleGloss(`${p}-${s}`)"
          @blur="openGloss = null"
        >
          <span v-for="(word, w) in words(segment)" :key="w" class="ink__word">{{ word.text }}</span>
          <span :id="`${id}-${p}-${s}`" class="gloss__tip" role="tooltip" lang="en">{{ segment.gloss }}</span>
        </span>
        <span v-else-if="segment.mark" class="pen" :class="`pen--${segment.mark}`">
          <span v-for="(word, w) in words(segment)" :key="w" class="ink__word"><DaisyMark v-if="word.daisy" />{{ word.text }}</span>
          <svg v-if="segment.mark === 'underline'" class="pen__stroke" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
            <path d="M1 6.5C18 3.5 36 7.8 52 5.2S84 3.6 99 6" pathLength="1" />
          </svg>
          <svg v-else-if="segment.mark === 'circle'" class="pen__stroke pen__stroke--circle" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M58 4C30 1 4 8 3 20s26 18 50 17 45-7 44-19S72 1 41 5" pathLength="1" />
          </svg>
        </span>
        <template v-else>
          <span v-for="(word, w) in words(segment)" :key="w" class="ink__word"><DaisyMark v-if="word.daisy" />{{ word.text }}</span>
        </template>
      </template></span>
    </component>
  </component>
</template>
