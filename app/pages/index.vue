<script setup lang="ts">
const siteUrl = 'https://daisy.sirlano.com/'
const previewImage = `${siteUrl}for-daisy.jpg`
const description = 'A little magazine for a very big day.'
const previewAlt = 'For Daisy, the graduation issue. A daisy on a lavender envelope.'
const albumOpen = useRuntimeConfig().public.albumOpen
const giftState = useRoute().query.gift
const envelope = useTemplateRef<HTMLDetailsElement>('envelope')
const letter = useTemplateRef<HTMLElement>('letter')
const giftButton = useTemplateRef<HTMLButtonElement>('giftButton')
const signIn = useTemplateRef<HTMLDialogElement>('signIn')
const googleLink = useTemplateRef<HTMLAnchorElement>('googleLink')
const signInOpen = ref(false)
const closing = ref(false)
let openingMotion: Animation | undefined

const prefersMotion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches

// A few daisies and sparkles spill out when the envelope opens.
interface Confetti { id: number, kind: 'daisy' | 'spark', x: number, rise: number, spin: number, delay: number, size: number }
const confetti = ref<Confetti[]>([])
let confettiId = 0

function spill() {
  if (!prefersMotion())
    return
  const pieces = Array.from({ length: 11 }, (_, index): Confetti => ({
    id: ++confettiId,
    kind: index % 3 === 0 ? 'spark' : 'daisy',
    x: Math.round((Math.random() - 0.5) * 260),
    rise: Math.round(120 + Math.random() * 150),
    spin: Math.round((Math.random() - 0.5) * 540),
    delay: 340 + Math.round(Math.random() * 260),
    size: Math.round(14 + Math.random() * 16),
  }))
  confetti.value = pieces
  setTimeout(() => {
    if (confetti.value === pieces)
      confetti.value = []
  }, 2200)
}

function onToggle() {
  if (envelope.value?.open)
    spill()
}

// The closed envelope leans toward the pointer and catches the light.
const tilt = ref({ x: 0, y: 0, light: 50, glow: 0 })
const tiltStyle = computed(() => ({
  '--tilt-x': `${tilt.value.x}deg`,
  '--tilt-y': `${tilt.value.y}deg`,
  '--light': `${tilt.value.light}%`,
  '--glow': String(tilt.value.glow),
}))

function onPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || envelope.value?.open || !prefersMotion() || !(event.currentTarget instanceof HTMLElement))
    return
  const box = event.currentTarget.getBoundingClientRect()
  const px = (event.clientX - box.left) / box.width - 0.5
  const py = (event.clientY - box.top) / box.height - 0.5
  tilt.value = { x: Math.round(-py * 14 * 10) / 10, y: Math.round(px * 18 * 10) / 10, light: Math.round((px + 0.5) * 100), glow: 1 }
}

function onPointerLeave() {
  tilt.value = { x: 0, y: 0, light: 50, glow: 0 }
}

const signInMessage = giftState === 'denied'
  ? 'That account isn’t on the guest list. Try the Google account you were invited with.'
  : giftState === 'retry'
    ? 'Sign-in didn’t finish. You can try again.'
    : giftState === 'unavailable'
      ? 'Sign-in is being set up. Check back in a little while.'
      : ''

function movePanel(panel: HTMLDialogElement, fromLetter: boolean) {
  const source = letter.value?.getBoundingClientRect()
  const target = panel.getBoundingClientRect()
  if (!source?.width || !target.width || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return

  const position = `translate(${source.left - target.left}px, ${source.top - target.top}px)`
  const size = `scale(${source.width / target.width}, ${source.height / target.height})`
  const frames: Keyframe[] = [
    { transform: `${position} ${size} rotate(-3deg)`, opacity: 0.85 },
    { transform: 'translateY(-14px) rotate(0.6deg)', opacity: 1, offset: 0.72 },
    { transform: 'none', opacity: 1 },
  ]
  return panel.animate(fromLetter ? frames : frames.reverse(), {
    duration: fromLetter ? 640 : 380,
    easing: fromLetter ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'cubic-bezier(0.55, 0, 0.75, 0.2)',
  })
}

function openSignIn() {
  const panel = signIn.value
  if (!panel || panel.open)
    return
  panel.showModal()
  signInOpen.value = true
  openingMotion = movePanel(panel, true)
  googleLink.value?.focus()
}

function onEnvelopeClick(event: MouseEvent) {
  if (albumOpen && envelope.value?.open && event.target instanceof Element && event.target.closest('.mail__letter')) {
    event.preventDefault()
    openSignIn()
  }
}

async function closeSignIn() {
  const panel = signIn.value
  if (!panel?.open || closing.value)
    return
  closing.value = true
  openingMotion?.cancel()
  openingMotion = undefined
  await movePanel(panel, false)?.finished
  panel.close()
  signInOpen.value = false
  closing.value = false
  giftButton.value?.focus({ preventScroll: true })
}

onMounted(() => {
  if (albumOpen && signInMessage)
    openSignIn()
})

useHead({ link: [{ rel: 'canonical', href: siteUrl }] })
useSeoMeta({
  title: 'For Daisy · The Graduation Issue',
  description,
  robots: 'noindex, nofollow',
  ogType: 'website',
  ogTitle: 'For Daisy',
  ogDescription: description,
  ogUrl: siteUrl,
  ogImage: previewImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: 'image/jpeg',
  ogImageAlt: previewAlt,
  twitterCard: 'summary_large_image',
  twitterTitle: 'For Daisy',
  twitterDescription: description,
  twitterImage: previewImage,
  twitterImageAlt: previewAlt,
})
</script>

<template>
  <main class="cover">
    <header class="cover__masthead">
      <span>Special delivery</span>
      <span class="cover__issue">The Graduation Issue</span>
      <span>No. 01 <span aria-hidden="true">/</span> 2026</span>
    </header>

    <section class="cover__spread" aria-labelledby="cover-title">
      <div class="cover__intro">
        <p class="cover__greeting" lang="de">Für dich, mit Liebe.</p>
        <h1 id="cover-title"><span>For</span> <em>Daisy.</em></h1>
        <p class="cover__description">{{ description }}</p>
      </div>

      <details ref="envelope" class="mail" :class="{ 'mail--in-focus': signInOpen }" :open="albumOpen && (giftState === 'open' || Boolean(signInMessage))" @toggle="onToggle">
        <summary class="mail__button" :style="tiltStyle" @click="onEnvelopeClick" @pointermove="onPointerMove" @pointerleave="onPointerLeave">
          <span class="mail__art" aria-hidden="true">
            <span class="mail__back" />
            <span ref="letter" class="mail__letter">
              <span>For my favorite graduate</span>
              <em lang="de">Herzlichen Glückwunsch!</em>
            </span>
            <span class="mail__front" />
            <span class="mail__flap" />
            <span class="mail__seal">
              <img src="/daisy.svg" width="35" height="35" alt="">
            </span>
            <span class="mail__stamp">With love<br> from him</span>
            <span class="mail__shine" />
            <span class="mail__confetti">
              <span
                v-for="piece in confetti"
                :key="piece.id"
                class="mail__piece"
                :class="`mail__piece--${piece.kind}`"
                :style="{ '--x': `${piece.x}px`, '--rise': `${piece.rise}px`, '--spin': `${piece.spin}deg`, '--delay': `${piece.delay}ms`, '--size': `${piece.size}px` }"
              >
                <img v-if="piece.kind === 'daisy'" src="/daisy.svg" alt="" width="24" height="24">
              </span>
            </span>
          </span>
          <span class="mail__action">
            <span class="mail__open-label">Open the envelope</span>
            <span class="mail__close-label">Close the envelope</span>
            <span class="mail__arrow" aria-hidden="true">↗</span>
          </span>
        </summary>
        <div class="mail__note" :class="{ 'mail__note--gift': albumOpen }">
          <span class="visually-hidden">
            For my favorite graduate. <span lang="de">Herzlichen Glückwunsch!</span>
          </span>
          <button v-if="albumOpen" ref="giftButton" class="mail__gift" type="button" @click="openSignIn">
            Open your gift <span aria-hidden="true">↗</span>
          </button>
          <template v-else>The graduation issue opens Thursday, 10 December.</template>
        </div>
      </details>
    </section>

    <dialog v-if="albumOpen" ref="signIn" class="gift-panel" aria-labelledby="gift-title" :class="{ 'gift-panel--closing': closing }" @cancel.prevent="closeSignIn">
      <span class="gift-panel__crease" aria-hidden="true" />
      <img src="/daisy.svg" alt="" width="46" height="46">
      <p class="gift-panel__postmark">The Graduation Issue</p>
      <h2 id="gift-title">A little gift<br><em>for you.</em></h2>
      <p>Sign in with your invited Google account to open the album.</p>
      <p v-if="signInMessage" class="gift-panel__message" role="status">{{ signInMessage }}</p>
      <a ref="googleLink" class="gift-panel__google" href="/auth/enter">Continue with Google <span aria-hidden="true">↗</span></a>
      <button type="button" class="gift-panel__cancel" @click="closeSignIn">Cancel</button>
    </dialog>

    <footer class="cover__footer">
      <time datetime="2026-12-10">10 December 2026</time>
      <span>Made for one reader.</span>
    </footer>
  </main>
</template>
