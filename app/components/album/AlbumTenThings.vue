<script setup lang="ts">
import type { InkParagraph } from '#shared/types/album'

defineProps<{ things: InkParagraph[] }>()
</script>

<template>
  <section id="ten-things" class="ten-things" aria-labelledby="ten-things-title">
    <div class="ten-things__stripes">
      <div class="postage-stamp" data-reveal>
        <div class="postage-stamp__inner">
          <h2 id="ten-things-title"><span>10</span> things I love about you</h2>
          <DaisyMark />
        </div>
      </div>
    </div>
    <div class="notebook">
      <InkText :paragraphs="things" hand list class="notebook__list" />
      <p class="notebook__sign" data-reveal>I LOVE YOU, <DaisyMark />DAISY.</p>
    </div>
  </section>
</template>
