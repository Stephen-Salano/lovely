<script setup lang="ts">
import type { AlbumWords } from '#shared/types/album'
import { wordLimits } from '#shared/types/album'
import '@fontsource/inspiration/latin-400.css'
import '@fontsource-variable/caveat/wght.css'
import '~/assets/css/album.css'
import '~/assets/css/studio.css'

useSeoMeta({ title: 'Your words · For Daisy', robots: 'noindex, nofollow' })

const { data, error } = await useFetch<{ words: AlbumWords, draft: AlbumWords }>('/api/album/words')
if (error.value || !data.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
const loaded: { words: AlbumWords, draft: AlbumWords } = data.value

type Key = keyof AlbumWords
const sections: { key: Key, title: string, where: string, lines: boolean }[] = [
  { key: 'greeting', title: 'Daisy’s greeting', where: 'The note she reads first, before the magazine opens.', lines: false },
  { key: 'essay', title: 'Graduation Reflections', where: 'The two-column essay under the big photo.', lines: false },
  { key: 'letter', title: 'From Him', where: 'Your letter in Inside Her World.', lines: false },
  { key: 'tenThings', title: 'Ten Things I Love', where: 'The notebook page. One thing per line, exactly ten.', lines: true },
]

const join = (words: AlbumWords, key: Key) => words[key].join(key === 'tenThings' ? '\n' : '\n\n')
const text = reactive(Object.fromEntries(sections.map(({ key }) => [key, join(loaded.words, key)])) as Record<Key, string>)
const saved = ref({ ...text })
const state = ref<'idle' | 'saving' | 'saved'>('idle')
const problem = ref('')
const fields: Partial<Record<Key, HTMLTextAreaElement>> = {}
const bindField = (key: Key) => (el: unknown) => {
  if (el instanceof HTMLTextAreaElement)
    fields[key] = el
}

const dirty = computed(() => sections.some(({ key }) => text[key] !== saved.value[key]))
const pieces = (key: Key) => (key === 'tenThings' ? text[key].split(/\n+/) : text[key].split(/\n\s*\n/)).map(piece => piece.trim()).filter(Boolean)
const preview = (key: Key) => pieces(key).map(ink)

function note(key: Key) {
  const list = pieces(key)
  if (key === 'tenThings' && list.length !== wordLimits.tenThings)
    return { tone: 'over', text: list.length > 10 ? `That’s ${list.length} things. She’s great, but the page says ten 😄` : `${list.length} of 10 — ${10 - list.length} more to go.` }
  if (key !== 'tenThings' && list.length > wordLimits[key])
    return { tone: 'over', text: `Up to ${wordLimits[key]} paragraphs here. Save some for the toast 🥂` }
  const longest = Math.max(0, ...list.map(piece => visibleLength(piece)))
  const limit = key === 'tenThings' ? wordLimits.thing : wordLimits.paragraph
  return limitNote(longest, limit, key === 'tenThings' ? 'caption' : 'message')
}

/** Wraps the selected words in a mark, or inserts an example where the cursor is. */
function mark(key: Key, open: string, close: string, example: string) {
  const field = fields[key]
  if (!field)
    return
  const start = field.selectionStart
  const end = field.selectionEnd
  const chosen = text[key].slice(start, end) || example
  text[key] = text[key].slice(0, start) + open + chosen + close + text[key].slice(end)
  nextTick(() => {
    field.focus()
    field.setSelectionRange(start + open.length, start + open.length + chosen.length)
  })
}

const reason = (failure: unknown) => {
  const status = failure && typeof failure === 'object' && 'statusCode' in failure ? Number(failure.statusCode) : 0
  const message = failure && typeof failure === 'object' && 'statusMessage' in failure && typeof failure.statusMessage === 'string' ? failure.statusMessage : ''
  return status >= 400 && status < 500 && message ? message : 'That didn’t save. Check your connection and try again.'
}

async function save() {
  state.value = 'saving'
  problem.value = ''
  try {
    const result = await $fetch<{ words: AlbumWords }>('/api/album/words', { method: 'PUT', body: { ...text } })
    for (const { key } of sections)
      text[key] = join(result.words, key)
    saved.value = { ...text }
    state.value = 'saved'
    await refreshNuxtData('graduation-album')
    setTimeout(() => { if (state.value === 'saved') state.value = 'idle' }, 2500)
  }
  catch (failure) {
    state.value = 'idle'
    problem.value = reason(failure)
  }
}

function restoreDraft(key: Key) {
  text[key] = join(loaded.draft, key)
}

function warnBeforeLeaving(event: BeforeUnloadEvent) {
  if (dirty.value)
    event.preventDefault()
}
onMounted(() => addEventListener('beforeunload', warnBeforeLeaving))
onBeforeUnmount(() => removeEventListener('beforeunload', warnBeforeLeaving))
</script>

<template>
  <main class="album studio studio--wide">
    <nav class="studio__nav">
      <NuxtLink to="/album">← Back to the magazine</NuxtLink>
    </nav>
    <header class="studio__head">
      <p class="studio__kicker">Only you see this page</p>
      <h1>Your <em>words</em></h1>
      <p class="studio__deck">Change anything here and it updates in the magazine for everyone.</p>
    </header>

    <details class="words-help">
      <summary>How to add pen marks and German</summary>
      <ul>
        <li><code>==words==</code> pink highlighter</li>
        <li><code>++words++</code> lavender highlighter</li>
        <li><code>__words__</code> pen underline</li>
        <li><code>((words))</code> hand-drawn circle</li>
        <li><code>[de:Ich bin stolz auf dich.|I’m proud of you.]</code> German, with the English she sees on tap</li>
        <li>Leave an empty line between paragraphs. In Ten Things, one line each.</li>
      </ul>
    </details>

    <section v-for="section in sections" :key="section.key" class="words-section" :aria-labelledby="`words-${section.key}`">
      <div class="words-section__edit">
        <h2 :id="`words-${section.key}`">{{ section.title }}</h2>
        <p class="words-section__where">{{ section.where }}</p>
        <div class="words-section__tools" role="group" :aria-label="`Marks for ${section.title}`">
          <button type="button" @click="mark(section.key, '==', '==', 'so proud of you')"><span class="pen pen--highlight">Highlight</span></button>
          <button type="button" @click="mark(section.key, '++', '++', 'me included')"><span class="pen pen--lavender">Lavender</span></button>
          <button type="button" @click="mark(section.key, '__', '__', 'always')">Underline</button>
          <button type="button" @click="mark(section.key, '((', '))', 'brave')">Circle</button>
          <button type="button" @click="mark(section.key, '[de:', '|English meaning]', 'Ich liebe dich.')">German</button>
          <button type="button" class="words-section__draft" @click="restoreDraft(section.key)">Use my first draft</button>
        </div>
        <textarea
          :ref="bindField(section.key)"
          v-model="text[section.key]"
          :rows="section.lines ? 12 : 9"
          :aria-describedby="`words-note-${section.key}`"
          spellcheck="true"
        />
        <p :id="`words-note-${section.key}`" class="words-section__note" :class="`is-${note(section.key).tone}`">{{ note(section.key).text }}</p>
      </div>
      <div class="words-section__preview" aria-label="Preview">
        <p class="words-section__label">Preview</p>
        <InkText :paragraphs="preview(section.key)" :hand="section.lines" :list="section.lines" />
      </div>
    </section>

    <AlbumControlCenter role="owner" />

    <div class="words-bar" role="region" aria-label="Save">
      <p v-if="problem" class="uploader__problem" role="alert">{{ problem }}</p>
      <p v-else class="words-bar__status" role="status">{{ state === 'saved' ? 'Saved. The magazine has your new words 💜' : dirty ? 'You have unsaved changes.' : 'Everything is saved.' }}</p>
      <button type="button" class="studio-button" :disabled="!dirty || state === 'saving'" :aria-busy="state === 'saving'" @click="save()">
        <span v-if="state === 'saving'" class="studio-spinner" aria-hidden="true" />{{ state === 'saving' ? 'Saving…' : 'Save my words' }}
      </button>
    </div>
  </main>
</template>
