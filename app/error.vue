<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)

useSeoMeta({
  title: () => missing.value ? 'Not in this issue · For Daisy' : 'Something went wrong · For Daisy',
  robots: 'noindex, nofollow',
})

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main class="cover lost">
    <header class="cover__masthead">
      <span>Special delivery</span>
      <span class="cover__issue">The Graduation Issue</span>
      <span>No. 01 <span aria-hidden="true">/</span> 2026</span>
    </header>

    <section class="lost__body" aria-labelledby="lost-title">
      <p class="lost__code" aria-hidden="true">{{ error.statusCode }}</p>
      <h1 id="lost-title">
        <template v-if="missing">Not in <em>this issue.</em></template>
        <template v-else>Something <em>went wrong.</em></template>
      </h1>
      <p class="lost__note">
        <template v-if="missing">This page isn’t part of the magazine.</template>
        <template v-else>Give it a moment and try again.</template>
      </p>
      <button type="button" class="lost__home" @click="goHome">
        Back to the envelope <span aria-hidden="true">↗</span>
      </button>
    </section>

    <footer class="cover__footer">
      <time datetime="2026-12-10">10 December 2026</time>
      <span>Made for one reader.</span>
    </footer>
  </main>
</template>

<style scoped>
.lost__body {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 14px;
  padding-block: 48px;
  text-align: center;
}

.lost__code {
  margin: 0;
  color: var(--lavender);
  font: italic 400 clamp(22px, 3vw, 32px) / 1 var(--serif);
  letter-spacing: 0.08em;
}

.lost h1 {
  margin: 0;
  font: 400 clamp(56px, 11vw, 140px) / 0.92 var(--serif);
  letter-spacing: -0.03em;
}

.lost h1 em {
  color: var(--lavender);
}

.lost__note {
  margin: 0;
  color: var(--quiet-ink);
  font-size: clamp(15px, 2vw, 19px);
  line-height: 1.5;
}

.lost__home {
  min-height: 44px;
  margin-top: 6px;
  border: 0;
  background: transparent;
  color: var(--lavender);
  font: 600 0.875rem / 1.3 var(--sans);
  text-decoration: underline;
  text-underline-offset: 0.3em;
  cursor: pointer;
}

.lost__home:focus-visible {
  outline: 2px solid var(--lavender);
  outline-offset: 4px;
}
</style>
