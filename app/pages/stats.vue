<script setup lang="ts">
import type { AlbumStats } from '#shared/types/guests'
import '@fontsource/inspiration/latin-400.css'
import '@fontsource-variable/caveat/wght.css'
import '~/assets/css/album.css'
import '~/assets/css/studio.css'

useSeoMeta({ title: 'Little numbers · For Daisy', robots: 'noindex, nofollow' })

const { data: stats, error, refresh } = await useFetch<AlbumStats>('/api/album/stats')
if (error.value || !stats.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
useLiveRefresh(refresh, 30_000)

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

function ago(iso: string | null) {
  if (!iso)
    return 'not yet'
  const minutes = Math.round((Date.now() - Date.parse(iso)) / 60_000)
  if (minutes < 2)
    return 'just now'
  if (minutes < 60)
    return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24)
    return `${plural(hours, 'hour')} ago`
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

const roleLabel = { owner: 'You', recipient: 'Daisy', guest: 'Guest' } as const
</script>

<template>
  <main v-if="stats" class="album studio studio--wide">
    <nav class="studio__nav">
      <NuxtLink to="/album">← Back to the magazine</NuxtLink>
    </nav>
    <header class="studio__head">
      <p class="studio__kicker">Only you see this page</p>
      <h1>Little <em>numbers</em></h1>
      <p class="studio__deck">How the magazine is doing. Updates on its own every half minute.</p>
    </header>

    <section class="stats-daisy" aria-labelledby="stats-daisy-title">
      <h2 id="stats-daisy-title"><DaisyMark /> Daisy</h2>
      <p v-if="stats.daisy.firstOpened">
        She first opened it <strong>{{ ago(stats.daisy.firstOpened) }}</strong>, and was last here <strong>{{ ago(stats.daisy.lastSeen) }}</strong>
        ({{ plural(stats.daisy.visits, 'visit') }}).
      </p>
      <p v-else>She hasn’t opened it yet. 🤫</p>
    </section>

    <ul class="stats-grid">
      <li class="stat stat--lavender">
        <span class="stat__number">{{ stats.people.visitors }}</span>
        <span class="stat__label">people have opened it</span>
      </li>
      <li class="stat stat--blush">
        <span class="stat__number">{{ stats.people.guestsInvited }}</span>
        <span class="stat__label">guests invited</span>
        <span class="stat__note">{{ stats.people.guestsActive }} can still get in · {{ stats.people.guestsVisited }} came by · {{ stats.people.invitedByDaisy }} invited by Daisy</span>
      </li>
      <li class="stat stat--peach">
        <span class="stat__number">{{ stats.wishes.total }}</span>
        <span class="stat__label">wishes for Daisy</span>
        <span class="stat__note">from {{ plural(stats.wishes.people, 'person', 'people') }} · latest {{ ago(stats.wishes.latest) }}</span>
      </li>
      <li class="stat stat--cream">
        <span class="stat__number">{{ stats.photos.total }}</span>
        <span class="stat__label">Graduation Day photos</span>
        <span class="stat__note">from {{ plural(stats.photos.people, 'person', 'people') }} · latest {{ ago(stats.photos.latest) }}</span>
      </li>
      <li class="stat stat--blush">
        <span class="stat__number">{{ stats.kisses }}</span>
        <span class="stat__label">kisses sent 💋</span>
        <span class="stat__note">from the Inside Her World photo</span>
      </li>
      <li class="stat stat--lavender">
        <span class="stat__number">{{ stats.emails.sent }}</span>
        <span class="stat__label">wish emails sent to Daisy</span>
        <span v-if="stats.emails.configured" class="stat__note">
          {{ stats.emails.waiting }} waiting · {{ stats.emails.notSent }} not sent · {{ stats.emails.lastDay }} of {{ stats.emails.dailyLimit }} used today
        </span>
        <span v-else class="stat__note">Email isn’t set up, so wishes stay on the wall.</span>
      </li>
      <li class="stat stat--cream">
        <span class="stat__number stat__number--word">{{ stats.graduates.portraitPublished ? 'Yes' : 'Not yet' }}</span>
        <span class="stat__label">Daisy’s portrait is up</span>
        <span class="stat__note">{{ plural(stats.graduates.daisyPrints, 'family print') }} beside it</span>
      </li>
    </ul>

    <section class="stats-people" aria-labelledby="stats-people-title">
      <h2 id="stats-people-title">Who’s been by</h2>
      <p v-if="!stats.visitors.length" class="stats-people__empty">Nobody yet.</p>
      <table v-else>
        <thead>
          <tr><th scope="col">Name</th><th scope="col">Visits</th><th scope="col">First</th><th scope="col">Last seen</th></tr>
        </thead>
        <tbody>
          <tr v-for="person in stats.visitors" :key="`${person.name}-${person.firstSeen}`">
            <th scope="row">{{ person.name }} <span class="stats-people__role" :class="`is-${person.role}`">{{ roleLabel[person.role] }}</span></th>
            <td>{{ person.visits }}</td>
            <td>{{ ago(person.firstSeen) }}</td>
            <td>{{ ago(person.lastSeen) }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <AlbumControlCenter role="owner" />
  </main>
</template>
