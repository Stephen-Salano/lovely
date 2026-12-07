import type { Ref } from 'vue'

const holdMs = 260
const slop = 8
const keyStep = 14
const arrows: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/**
 * Lets the children matching `selector` be moved around inside `container`.
 * Mouse and pen drag straight away. A finger must press and hold first, so an
 * ordinary swipe still scrolls the page. Arrow keys move a focused item.
 * The offset lives in --dx/--dy, which the item's CSS feeds to `translate`.
 */
export function useDragAround(container: Ref<HTMLElement | null>, selector: string) {
  let item: HTMLElement | null = null
  let pointerId = -1
  let lifted = false
  let moved = false
  let holdTimer: ReturnType<typeof setTimeout> | undefined
  let start = { x: 0, y: 0, dx: 0, dy: 0 }
  let layer = 10

  const offset = (el: HTMLElement) => ({
    dx: Number.parseFloat(el.style.getPropertyValue('--dx')) || 0,
    dy: Number.parseFloat(el.style.getPropertyValue('--dy')) || 0,
  })

  function place(el: HTMLElement, dx: number, dy: number) {
    const box = container.value?.getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    const now = offset(el)
    if (box) {
      // Keep at least half of the item inside the desk.
      const left = rect.left - now.dx
      const top = rect.top - now.dy
      dx = Math.min(Math.max(dx, box.left - left - rect.width / 2), box.right - left - rect.width / 2)
      dy = Math.min(Math.max(dy, box.top - top - rect.height / 2), box.bottom - top - rect.height / 2)
    }
    el.style.setProperty('--dx', `${Math.round(dx)}px`)
    el.style.setProperty('--dy', `${Math.round(dy)}px`)
  }

  function lift() {
    if (!item)
      return
    lifted = true
    item.classList.add('is-lifted')
    item.style.zIndex = String(++layer)
    navigator.vibrate?.(8)
  }

  function drop() {
    clearTimeout(holdTimer)
    item?.classList.remove('is-lifted')
    item = null
    pointerId = -1
    lifted = false
  }

  function onPointerDown(event: PointerEvent) {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null
    if (!target || event.button > 0)
      return
    item = target
    pointerId = event.pointerId
    moved = false
    start = { x: event.clientX, y: event.clientY, ...offset(target) }
    if (event.pointerType === 'touch') {
      holdTimer = setTimeout(lift, holdMs)
    }
    else {
      event.preventDefault()
      target.setPointerCapture(event.pointerId)
      lift()
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (!item || event.pointerId !== pointerId)
      return
    const x = event.clientX - start.x
    const y = event.clientY - start.y
    if (!lifted) {
      // The finger moved before the hold finished: it is a scroll, not a pick-up.
      if (Math.hypot(x, y) > slop)
        drop()
      return
    }
    if (Math.hypot(x, y) > 3)
      moved = true
    place(item, start.dx + x, start.dy + y)
  }

  function onPointerEnd(event: PointerEvent) {
    if (event.pointerId === pointerId)
      drop()
  }

  // Once a finger has picked something up, stop the page from scrolling under it.
  function onTouchMove(event: TouchEvent) {
    if (lifted && event.cancelable)
      event.preventDefault()
  }

  // A drag should not also count as a tap.
  function onClick(event: MouseEvent) {
    if (moved) {
      event.stopPropagation()
      event.preventDefault()
      moved = false
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null
    const step = arrows[event.key]
    if (!target || !step)
      return
    event.preventDefault()
    const [x, y] = step
    const now = offset(target)
    target.style.zIndex = String(++layer)
    place(target, now.dx + x * keyStep, now.dy + y * keyStep)
  }

  onMounted(() => {
    const el = container.value
    if (!el)
      return
    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerEnd)
    el.addEventListener('pointercancel', onPointerEnd)
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('click', onClick, true)
    el.addEventListener('keydown', onKeyDown)
  })

  onBeforeUnmount(() => {
    clearTimeout(holdTimer)
    const el = container.value
    if (!el)
      return
    el.removeEventListener('pointerdown', onPointerDown)
    el.removeEventListener('pointermove', onPointerMove)
    el.removeEventListener('pointerup', onPointerEnd)
    el.removeEventListener('pointercancel', onPointerEnd)
    el.removeEventListener('touchmove', onTouchMove)
    el.removeEventListener('click', onClick, true)
    el.removeEventListener('keydown', onKeyDown)
  })
}
