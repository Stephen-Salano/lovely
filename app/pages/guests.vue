<script setup lang="ts">
import type { GuestDuration, GuestEntry, Viewer } from '#shared/types/guests'
import { guestDurations } from '#shared/types/guests'
import '@fontsource/inspiration/latin-400.css'
import '@fontsource-variable/caveat/wght.css'
import '~/assets/css/album.css'
import '~/assets/css/studio.css'

useSeoMeta({ title: 'Guests · For Daisy', robots: 'noindex, nofollow' })

const [{ data: guests, error }, { data: viewer }] = await Promise.all([
  useFetch<GuestEntry[]>('/api/guests', { default: () => [] }),
  useFetch<Viewer>('/api/album/viewer', { key: 'viewer' }),
])
if (error.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })

const labels: Record<GuestDuration, string> = { 24: '1 day', 48: '2 days', 168: '1 week' }
const form = reactive({ name: '', email: '', hours: 48 as GuestDuration })
const busy = ref(false)
const problem = ref('')
const notice = ref('')
const now = ref(Date.now())
let clock: ReturnType<typeof setInterval> | undefined
onMounted(() => { clock = setInterval(() => { now.value = Date.now() }, 30_000) })
onBeforeUnmount(() => clearInterval(clock))

function left(guest: GuestEntry) {
  const ms = Date.parse(guest.expiresAt) - now.value
  if (ms <= 0)
    return 'Access ended'
  const hours = Math.floor(ms / 3_600_000)
  return hours >= 24 ? `${Math.floor(hours / 24)} day${hours >= 48 ? 's' : ''} ${hours % 24} h left` : hours ? `${hours} h left` : `${Math.ceil(ms / 60_000)} min left`
}

const reason = (failure: unknown) => {
  const status = failure && typeof failure === 'object' && 'statusCode' in failure ? Number(failure.statusCode) : 0
  const message = failure && typeof failure === 'object' && 'statusMessage' in failure && typeof failure.statusMessage === 'string' ? failure.statusMessage : ''
  return status >= 400 && status < 500 && message ? message : 'That didn’t work. Check your connection and try again.'
}

async function add() {
  busy.value = true
  problem.value = ''
  notice.value = ''
  try {
    const guest = await $fetch<GuestEntry>('/api/guests', { method: 'POST', body: { ...form } })
    guests.value = [guest, ...guests.value.filter(entry => entry.email !== guest.email)]
    notice.value = `${guest.name} can visit for ${labels[form.hours]}. Send them the link: they sign in with that Google account.`
    form.name = ''
    form.email = ''
  }
  catch (failure) {
    problem.value = reason(failure)
  }
  finally {
    busy.value = false
  }
}

async function extend(guest: GuestEntry, hours: GuestDuration) {
  problem.value = ''
  try {
    const updated = await $fetch<GuestEntry>('/api/guests', { method: 'POST', body: { email: guest.email, hours, action: 'extend' } })
    guests.value = guests.value.map(entry => entry.email === updated.email ? updated : entry)
  }
  catch (failure) {
    problem.value = reason(failure)
  }
}

async function revoke(guest: GuestEntry) {
  problem.value = ''
  try {
    await $fetch('/api/guests', { method: 'DELETE', body: { email: guest.email } })
    guests.value = guests.value.filter(entry => entry.email !== guest.email)
  }
  catch (failure) {
    problem.value = reason(failure)
  }
}
</script>

<template>
  <main class="album studio studio--narrow">
    <nav class="studio__nav">
      <NuxtLink to="/album">← Back to the magazine</NuxtLink>
    </nav>
    <header class="studio__head">
      <p class="studio__kicker">Only you and Daisy see this page</p>
      <h1>The guest <em>list</em></h1>
      <p class="studio__deck">Invite someone by their Google email. They can read the magazine, send Daisy a wish and share photos until their time runs out.</p>
    </header>

    <form class="guest-form" @submit.prevent="add">
      <label><span>Name</span><input v-model="form.name" required autocomplete="off" placeholder="Auntie Grace"></label>
      <label><span>Google email</span><input v-model="form.email" required type="email" autocomplete="off" inputmode="email" placeholder="name@gmail.com"></label>
      <fieldset>
        <legend>Access for</legend>
        <label v-for="hours in guestDurations" :key="hours" class="guest-form__chip">
          <input v-model="form.hours" type="radio" name="hours" :value="hours">
          <span>{{ labels[hours] }}</span>
        </label>
      </fieldset>
      <button type="submit" class="studio-button" :disabled="busy" :aria-busy="busy">
        <span v-if="busy" class="studio-spinner" aria-hidden="true" />{{ busy ? 'Adding…' : 'Add to the guest list' }}
      </button>
      <p v-if="notice" class="guest-form__notice" role="status">{{ notice }}</p>
    </form>

    <p v-if="problem && !busy" class="uploader__problem guest-list__problem" role="alert">{{ problem }}</p>
    <ul v-if="guests.length" class="guest-list">
      <li v-for="guest in guests" :key="guest.email" :class="{ 'is-ended': Date.parse(guest.expiresAt) <= now }">
        <div>
          <p class="guest-list__name">{{ guest.name }}</p>
          <p class="guest-list__email">{{ guest.email }}</p>
        </div>
        <p class="guest-list__left">{{ left(guest) }}</p>
        <div class="guest-list__actions">
          <button type="button" @click="extend(guest, 48)">+2 days</button>
          <button type="button" class="guest-list__revoke" @click="revoke(guest)">Remove</button>
        </div>
      </li>
    </ul>
    <p v-else class="gallery__empty">No guests yet.</p>
    <AlbumControlCenter v-if="viewer" :role="viewer.role" />
  </main>
</template>
