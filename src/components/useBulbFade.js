import { useEffect } from 'react'
import { useReducedMotion } from '@react-spring/web'

export default function useBulbFade(scene, enabled) {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!enabled || reduced !== false) return
    const viewport = scene.current
    let previous
    let timer

    function fadeOne() {
      const port = viewport.getBoundingClientRect()
      const bulbs = viewport.querySelectorAll('[data-light-string]:not([data-scenery-offscreen]) [data-string-bulb]:not(.tree-interactive-glass)')
      const visible = [...bulbs].filter(bulb => {
        if (bulb === previous) return false
        const rect = bulb.getBoundingClientRect()
        return rect.width > 0 && rect.top >= port.top && rect.bottom <= port.bottom &&
          rect.left >= port.left && rect.right <= port.right
      })
      const bulb = visible[Math.floor(Math.random() * visible.length)]
      if (bulb) {
        previous = bulb
        bulb.setAttribute('data-bulb-resting', '')
      }
      timer = setTimeout(() => {
        bulb?.removeAttribute('data-bulb-resting')
        timer = setTimeout(fadeOne, 18000 + Math.random() * 12000)
      }, 1600)
    }

    function stop() {
      clearTimeout(timer)
      previous?.removeAttribute('data-bulb-resting')
    }
    function startWhenVisible() {
      stop()
      if (!document.hidden) timer = setTimeout(fadeOne, 5000 + Math.random() * 4000)
    }
    startWhenVisible()
    document.addEventListener('visibilitychange', startWhenVisible)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', startWhenVisible)
    }
  }, [scene, enabled, reduced])
}
