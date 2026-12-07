import { defineEventHandler, getQuery, sendRedirect, useRuntimeConfig } from 'nuxt/server'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  if (!config.public.albumOpen)
    return sendRedirect(event, '/')
  if (typeof config.appSecret !== 'string' || config.appSecret.length < 32 || !config.oauth.oidc.clientId || !config.oauth.oidc.clientSecret)
    return sendRedirect(event, '/?gift=unavailable')

  const handleGoogle = defineOAuthOidcEventHandler({
    config: {
      openidConfig: 'https://accounts.google.com/.well-known/openid-configuration',
      redirectURL: new URL('/auth/google', config.siteOrigin).href,
      scope: ['openid', 'email'],
      params: { authorization_endpoint: { prompt: 'select_account' } },
    },
    async onSuccess(event, { user }) {
      if (!user.sub || user.email_verified !== true || typeof user.email !== 'string' || !await albumRoleForEmail(config, user.email))
        return sendRedirect(event, '/?gift=denied')

      await replaceUserSession(event, {
        secure: { email: user.email },
      })
      return sendRedirect(event, '/album')
    },
    onError(event) {
      return sendRedirect(event, getQuery(event).error === 'access_denied' ? '/?gift=open' : '/?gift=retry')
    },
  })

  try {
    return await handleGoogle(event)
  }
  catch {
    return sendRedirect(event, '/?gift=retry')
  }
})
