/**
 * Keeps a list fresh without a reload: refetches every `everyMs` while the tab is visible,
 * right away when someone comes back to it, and never while hidden. Small JSON lists, so
 * polling stays cheap even with a room full of guests.
 */
export function useLiveRefresh(refresh: () => Promise<unknown>, everyMs = 15_000) {
  let timer: ReturnType<typeof setInterval> | undefined
  let busy = false

  async function tick() {
    if (busy || document.visibilityState !== 'visible')
      return
    busy = true
    try {
      await refresh()
    }
    catch {
      // A missed refresh is fine; the next one catches up.
    }
    finally {
      busy = false
    }
  }

  function onVisibility() {
    if (document.visibilityState === 'visible')
      void tick()
  }

  onMounted(() => {
    timer = setInterval(tick, everyMs)
    document.addEventListener('visibilitychange', onVisibility)
  })
  onBeforeUnmount(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisibility)
  })
}
