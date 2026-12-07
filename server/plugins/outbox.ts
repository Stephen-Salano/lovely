// Picks up wish emails left from before a restart, and retries the ones that are due.
export default defineNitroPlugin((nitro) => {
  const tick = () => void drainOutbox().catch(error => console.error('[outbox]', error))
  const timer = setInterval(tick, 60_000)
  timer.unref()
  setTimeout(tick, 5_000).unref()
  nitro.hooks.hook('close', () => clearInterval(timer))
})
