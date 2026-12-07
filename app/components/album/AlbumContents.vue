<script setup lang="ts">
const chapters = [
  { page: '03', title: 'Your Calendar', href: '#calendar' },
  { page: '05', title: 'Graduation Reflections', href: '#reflections' },
  { page: '07', title: 'Daisy like the Flower', href: '#like-the-flower' },
  { page: '09', title: 'Inside Her World', href: '#inside-her-world' },
  { page: '11', title: 'From Him', href: '#from-him' },
  { page: '13', title: 'Ten Things I Love', href: '#ten-things' },
  { page: '15', title: 'A Year at a Glance', href: '#a-year-at-a-glance' },
  { page: '17', title: 'A Bunch of Graduates', href: '#graduates' },
  { page: '19', title: 'Graduation Day', href: '#graduation-day' },
  { page: '21', title: 'Wishes for Daisy', href: '#wishes' },
  { page: '23', title: 'Together, Always', href: '#together' },
]
</script>

<template>
  <section class="contents-page" aria-labelledby="contents-title">
    <h2 id="contents-title" class="contents-page__title" data-reveal>
      <span>Table</span><em>of</em><span>Contents</span>
    </h2>
    <nav aria-label="In this issue">
      <ol class="contents-page__list">
        <li v-for="(chapter, index) in chapters" :key="chapter.href" data-reveal :style="{ '--i': index }">
          <a :href="chapter.href">
            <span class="contents-page__number">{{ chapter.page }}</span>
            <span class="contents-page__name">{{ chapter.title }}</span>
          </a>
        </li>
      </ol>
    </nav>
  </section>
</template>
