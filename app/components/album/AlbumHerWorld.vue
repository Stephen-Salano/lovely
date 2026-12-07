<script setup lang="ts">
import type { AlbumContent } from '#shared/types/album'

defineProps<{ world: AlbumContent['world'] }>()

const wiggling = ref<string | null>(null)
function wiggle(name: string) {
  wiggling.value = null
  requestAnimationFrame(() => { wiggling.value = name })
}

const desk = useTemplateRef<HTMLElement>('desk')
useDragAround(desk, '.keepsake')
</script>

<template>
  <section class="her-world" aria-labelledby="her-world-title">
    <div class="her-world__desk">
      <h2 id="her-world-title" class="her-world__title" data-reveal>
        <span>Inside</span><em>her</em><span class="her-world__world">World</span>
      </h2>

      <ul ref="desk" class="her-world__objects" aria-label="Little things" aria-describedby="her-world-hint">
        <li
          v-for="(item, index) in world.keepsakes"
          :key="item.src"
          class="keepsake"
          :class="[`keepsake--${index + 1}`, { 'is-wiggling': wiggling === item.src }]"
          tabindex="0" @click="wiggle(item.src)" @keydown.enter.prevent="wiggle(item.src)" @keydown.space.prevent="wiggle(item.src)"
        >
          <img :src="item.src" :srcset="item.srcset" sizes="(min-width: 900px) 220px, 34vw" :width="item.width" :height="item.height" :alt="item.alt" loading="lazy" decoding="async" draggable="false">
        </li>
        <li class="keepsake keepsake--ticket" :class="{ 'is-wiggling': wiggling === 'ticket' }" tabindex="0" @click="wiggle('ticket')" @keydown.enter.prevent="wiggle('ticket')" @keydown.space.prevent="wiggle('ticket')">
          <svg viewBox="0 0 260 120" role="img" aria-label="A movie ticket: admit two, movie night">
            <path class="ticket__paper" d="M10 8h240v36a16 16 0 0 0 0 32v36H10V76a16 16 0 0 0 0-32Z" />
            <path class="ticket__rule" d="M190 14v92" stroke-dasharray="4 5" />
            <text x="28" y="40" class="ticket__small">CINEMA · TWO SEATS, SIDE BY SIDE</text>
            <text x="28" y="74" class="ticket__big">ADMIT TWO</text>
            <text x="28" y="98" class="ticket__small">MOVIE NIGHT · STEPHEN &amp; DAISY</text>
            <text x="220" y="64" class="ticket__stub" transform="rotate(-90 220 64)">No. 0010</text>
          </svg>
        </li>
        <li class="keepsake keepsake--treats" :class="{ 'is-wiggling': wiggling === 'treats' }" tabindex="0" @click="wiggle('treats')" @keydown.enter.prevent="wiggle('treats')" @keydown.space.prevent="wiggle('treats')">
          <svg viewBox="0 0 220 200" role="img" aria-label="A bucket of chicken and a few sweets">
            <g class="treats__bucket">
              <path d="M58 70h104l-14 118H72Z" fill="#fff" stroke="#3a2232" stroke-width="3" />
              <path d="M66 70h14l6 118H76Zm30 0h14v118H96Zm30 0h14l-4 118h-10Z" fill="#d6283a" />
              <path d="M54 58h112v14H54Z" fill="#fff" stroke="#3a2232" stroke-width="3" />
              <g fill="#c9822d" stroke="#3a2232" stroke-width="2.5">
                <path d="M70 58c-6-18 10-30 24-22 6-12 26-10 28 4 14-8 30 2 26 18Z" />
                <circle cx="96" cy="44" r="4" fill="#e9b26a" stroke="none" />
                <circle cx="124" cy="40" r="3.5" fill="#e9b26a" stroke="none" />
              </g>
              <text x="110" y="132" text-anchor="middle" class="treats__label">KFC</text>
            </g>
            <g class="treats__candy" transform="translate(150 132) rotate(-18)">
              <path d="M-14 0l-12-10v20Zm28 0 12-10v20Z" fill="#c9b8ec" stroke="#3a2232" stroke-width="2" />
              <circle r="15" fill="#f8c8dc" stroke="#3a2232" stroke-width="2.5" />
              <path d="M-9-9a13 13 0 0 1 18 18" fill="none" stroke="#e0569a" stroke-width="4" />
            </g>
            <g class="treats__lolly" transform="translate(30 120) rotate(14)">
              <path d="M0 0v68" stroke="#3a2232" stroke-width="3" />
              <circle r="20" fill="#e9e1f7" stroke="#3a2232" stroke-width="2.5" />
              <path d="M0-12a12 12 0 1 1-10 6a8 8 0 1 0 14-2" fill="none" stroke="#9a6fd0" stroke-width="3.5" />
            </g>
          </svg>
          <span class="keepsake__note">sweets &amp; KFC, obviously</span>
        </li>
        <li class="keepsake keepsake--tulips" :class="{ 'is-wiggling': wiggling === 'tulips' }" tabindex="0" @click="wiggle('tulips')" @keydown.enter.prevent="wiggle('tulips')" @keydown.space.prevent="wiggle('tulips')">
          <img src="/album/tulips.webp" width="520" height="732" alt="A bouquet of pink tulips" loading="lazy" draggable="false">
        </li>
        <li class="keepsake keepsake--camera" :class="{ 'is-wiggling': wiggling === 'camera' }" tabindex="0" @click="wiggle('camera')" @keydown.enter.prevent="wiggle('camera')" @keydown.space.prevent="wiggle('camera')">
          <img src="/album/instant-camera.webp" width="420" height="420" alt="A pink instant camera" loading="lazy" draggable="false">
        </li>
      </ul>
      <p class="her-world__caption" data-reveal>The fragrance she picked out for me.</p>
      <p id="her-world-hint" class="her-world__hint">
        <span class="her-world__hint-fine">Psst, you can move these around.</span>
        <span class="her-world__hint-touch">Psst, press and hold to move these around.</span>
        <span class="visually-hidden">Focus one and use the arrow keys.</span>
      </p>
    </div>

    <div id="from-him" class="from-him">
      <div class="from-him__letter">
        <p class="from-him__label" data-reveal>From him</p>
        <InkText :paragraphs="world.letter" />
        <div class="from-him__sign" data-reveal>
          <InkText :paragraphs="[[{ text: 'Ich liebe dich, meine Daisy.', gloss: 'I love you, my Daisy.' }]]" />
          <span class="from-him__name">Stephen</span>
        </div>
      </div>
      <div class="film-strip" aria-label="Little frames from our year">
        <div class="film-strip__reel">
          <figure v-for="frame in world.filmstrip" :key="frame.src" class="film-strip__frame">
            <img :src="frame.src" :srcset="frame.srcset" sizes="(min-width: 900px) 260px, 40vw" :width="frame.width" :height="frame.height" :alt="frame.alt" loading="lazy" decoding="async" draggable="false">
          </figure>
        </div>
      </div>
    </div>
  </section>
</template>
