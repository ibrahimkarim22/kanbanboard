import { useEffect } from 'react'

// Observe whole strings and fixtures once, rather than measuring every bulb on scroll.
export default function useSceneryVisibility(container, selector, count = 1) {
  useEffect(() => {
    if (!count || !window.IntersectionObserver) return
    const node = container.current
    const targets = node.querySelectorAll(selector)
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.toggleAttribute('data-scenery-offscreen', !isIntersecting)
        target.style.setProperty('--scenery-play-state', isIntersecting ? 'running' : 'paused')
      }
    }, { root: node.closest('.scene-scroll'), rootMargin: '64px 0px' })
    targets.forEach(target => observer.observe(target))
    return () => {
      observer.disconnect()
      targets.forEach(target => {
        target.removeAttribute('data-scenery-offscreen')
        target.style.removeProperty('--scenery-play-state')
      })
    }
  }, [container, selector, count])
}
