export default defineNuxtConfig({
  compatibilityDate: '2026-12-07',
  devtools: { enabled: false },
  css: [
    '@fontsource/instrument-serif/latin-400.css',
    '@fontsource/instrument-serif/latin-400-italic.css',
    '~/assets/css/main.css',
  ],
  typescript: { strict: true },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', href: '/daisy.svg', type: 'image/svg+xml' }],
    },
  },
  routeRules: {
    '/**': {
      headers: {
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
      },
    },
  },
})
