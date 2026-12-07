/**
 * One observer for the whole album: anything marked `data-reveal` gets `is-in` the first time it scrolls into view.
 * Content stays visible without JavaScript or with reduced motion, because hiding is gated on `motion-ok` on the root.
 */
export function useReveal(root: Readonly<Ref<HTMLElement | null>>) {
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    const element = root.value
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return

    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting)
          continue
        entry.target.classList.add('is-in')
        observer?.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 })

    element.querySelectorAll('[data-reveal]').forEach(target => observer?.observe(target))
    element.classList.add('motion-ok')
  })

  onBeforeUnmount(() => observer?.disconnect())
}
