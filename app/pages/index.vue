<script setup lang="ts">
const siteUrl = 'https://daisy.sirlano.com/'
const previewImage = `${siteUrl}for-daisy.jpg`
const description = 'A little magazine for a very big day.'
const previewAlt = 'For Daisy, the graduation issue. A daisy on a lavender envelope.'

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

      <details class="mail">
        <summary class="mail__button">
          <span class="mail__art" aria-hidden="true">
            <span class="mail__back" />
            <span class="mail__letter">
              <span>For my favorite graduate</span>
              <em lang="de">Herzlichen Glückwunsch!</em>
            </span>
            <span class="mail__front" />
            <span class="mail__flap" />
            <span class="mail__seal">
              <img src="/daisy.svg" width="35" height="35" alt="">
            </span>
            <span class="mail__stamp">With love<br> from him</span>
          </span>
          <span class="mail__action">
            <span class="mail__open-label">Open the envelope</span>
            <span class="mail__close-label">Close the envelope</span>
            <span class="mail__arrow" aria-hidden="true">↗</span>
          </span>
        </summary>
        <p class="mail__note">
          <span class="visually-hidden">
            For my favorite graduate. <span lang="de">Herzlichen Glückwunsch!</span>
          </span>
          The graduation issue opens Thursday, 10 December.
        </p>
      </details>
    </section>

    <footer class="cover__footer">
      <time datetime="2026-12-10">10 December 2026</time>
      <span>Made for one reader.</span>
    </footer>
  </main>
</template>
