import { useLayoutEffect, useRef } from 'react'
import { createInterpolator, easings, useReducedMotion } from '@react-spring/web'

// Ease depth over the distance travelled. Each scroll offset has one painted
// position, including the first and last pixels of the journey.
const depthAt = createInterpolator({
  range: [0, 1], output: [-1, 1], extrapolate: 'clamp', easing: easings.easeInOutSine,
})

export default function useTreeTravel(scene, hasTree, ambient) {
  const reduced = useReducedMotion()
  const enabled = ambient && reduced === false
  const destination = useRef(null)

  useLayoutEffect(() => {
    const viewport = scene.current
    if (!hasTree || !enabled) return
    const cityBackdrop = viewport.querySelector('.city-framing')
    const outdoorSnow = viewport.querySelector('.outdoor-snow')
    const roomWindow = viewport.querySelector('.room-window')
    const zones = [...viewport.querySelectorAll('.tree-environment, .outdoor-sky')].map(node => ({
      node,
      layers: [...node.querySelectorAll('[data-parallax]')].map(layer => ({
        layer, distance: Number(layer.dataset.parallax),
      })),
    })).filter(zone => zone.layers.length)
    let portHeight
    let amount
    function paint() {
      const scrollTop = viewport.scrollTop
      for (const zone of zones) {
        const phase = depthAt((scrollTop - zone.top + portHeight) / (zone.height + portHeight)) - zone.originPhase
        if (phase === zone.phase) continue
        zone.phase = phase
        for (const { layer, distance } of zone.layers) {
          const shift = (phase * distance * amount).toFixed(2) + 'px'
          layer.style.transform = 'translateY(' + shift + ')'
          if (layer === cityBackdrop) {
            roomWindow?.style.setProperty('--city-drift', shift)
            if (outdoorSnow) outdoorSnow.style.transform = layer.style.transform
          }
        }
      }
    }
    // Measure on layout changes. Passive scrolling only updates distant artwork.
    function measure() {
      const portTop = viewport.getBoundingClientRect().top
      portHeight = viewport.clientHeight
      amount = viewport.clientWidth <= 760 ? .6 : 1
      for (const zone of zones) {
        const rect = zone.node.getBoundingClientRect()
        zone.top = viewport.scrollTop + rect.top - portTop
        zone.height = rect.height
        // Use the illustrated positions as the starting point for sky travel.
        zone.originPhase = zone.node.dataset.parallaxOrigin === 'top'
          ? depthAt(portHeight / (zone.height + portHeight)) : 0
        zone.phase = null
      }
      paint()
    }
    // Some browsers continue a scripted smooth scroll through the next wheel
    // or press. Cancel only a pending shortcut, before native input takes over.
    const events = new AbortController()
    const options = { passive: true, capture: true, signal: events.signal }
    function interrupt() {
      if (destination.current === null) return
      destination.current = null
      viewport.scrollTo({ top: viewport.scrollTop, behavior: 'instant' })
    }
    function arrived() {
      if (destination.current !== null && Math.abs(viewport.scrollTop - destination.current) <= 1) destination.current = null
    }
    viewport.addEventListener('scroll', paint, { passive: true, signal: events.signal })
    viewport.addEventListener('scrollend', arrived, options)
    for (const type of ['wheel', 'pointerdown', 'keydown']) window.addEventListener(type, interrupt, options)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    zones.forEach(({ node }) => observer.observe(node))
    return () => {
      events.abort()
      interrupt()
      observer.disconnect()
      roomWindow?.style.removeProperty('--city-drift')
      outdoorSnow?.style.removeProperty('transform')
      for (const { layers } of zones) {
        for (const { layer } of layers) layer.style.removeProperty('transform')
      }
    }
  }, [scene, hasTree, enabled])

  return offset => {
    const viewport = scene.current
    const top = Math.min(Math.max(0, offset), viewport.scrollHeight - viewport.clientHeight)
    destination.current = enabled && Math.abs(viewport.scrollTop - top) > 1 ? top : null
    viewport.scrollTo({ top, behavior: enabled ? 'smooth' : 'instant' })
  }
}
