export default defineNuxtConfig({
  compatibilityDate: '2026-12-07',
  devtools: { enabled: false },
  modules: ['nuxt-auth-utils'],
  auth: { loadStrategy: 'none' },
  css: [
    '@fontsource/instrument-serif/latin-400.css',
    '@fontsource/instrument-serif/latin-400-italic.css',
    '~/assets/css/main.css',
  ],
  typescript: { strict: true },
  runtimeConfig: {
    siteOrigin: 'https://daisy.sirlano.com',
    albumOwnerEmail: '',
    albumRecipientEmail: '',
    privateDataDir: '.data',
    session: {
      maxAge: 60 * 60 * 24 * 7,
      cookie: { secure: true, httpOnly: true, sameSite: 'lax' },
    },
    public: {
      albumOpen: false,
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', href: '/daisy.svg', type: 'image/svg+xml' }],
    },
  },
  routeRules: {
    '/album': { headers: { 'Cache-Control': 'private, no-store' } },
    '/manage': { headers: { 'Cache-Control': 'private, no-store' } },
    '/api/album/**': { headers: { 'Cache-Control': 'private, no-store' } },
    '/api/_auth/**': { headers: { 'Cache-Control': 'private, no-store' } },
    '/auth/**': {
      headers: {
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
      },
    },
    '/**': {
      headers: {
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
      },
    },
  },
})
