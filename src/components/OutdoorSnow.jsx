import { useLayoutEffect, useRef } from 'react'
import { createSnowfallRenderer } from './snowfallRenderer.js'

function connectRenderer(layer, paneLayer) {
  let worker, local, size, running = false
  let visibility = { outdoor: true, windowPane: true }

  function mountCanvas(host) {
    const canvas = document.createElement('canvas')
    host.replaceChildren(canvas)
    return canvas
  }
  function startLocalRenderer() {
    // A transferred canvas cannot be reused if the worker fails to start.
    if (worker) {
      worker.onerror = worker.onmessage = null
      worker.terminate()
      worker = null
    }
    try {
      local = createSnowfallRenderer(mountCanvas(layer), mountCanvas(paneLayer))
    } catch {
      // The board is still usable when a browser disables 2D canvas entirely.
      return
    }
    local.setVisibility(visibility)
    if (size) local.resize(size)
    local.setRunning(running)
  }

  if (typeof Worker === 'function' && HTMLCanvasElement.prototype.transferControlToOffscreen) {
    try {
      worker = new Worker(new URL('./snowfall.worker.js', import.meta.url), { type: 'module' })
      worker.onerror = event => { event.preventDefault(); startLocalRenderer() }
      worker.onmessage = ({ data }) => { if (data.type === 'error') startLocalRenderer() }
      const canvas = mountCanvas(layer).transferControlToOffscreen()
      const paneCanvas = mountCanvas(paneLayer).transferControlToOffscreen()
      worker.postMessage({ type: 'init', canvas, paneCanvas }, [canvas, paneCanvas])
    } catch {
      startLocalRenderer()
    }
  } else {
    startLocalRenderer()
  }

  return {
    resize(next) {
      size = next
      layer.style.setProperty('--snow-bitmap-scale', 1 / size.ratio)
      if (worker) worker.postMessage({ type: 'size', ...size })
      else local?.resize(size)
    },
    setRunning(next) {
      if (running === next) return
      running = next
      if (worker) worker.postMessage({ type: 'running', value: running })
      else local?.setRunning(running)
    },
    setVisibility(next) {
      if (visibility.outdoor === next.outdoor && visibility.windowPane === next.windowPane) return
      visibility = next
      if (worker) worker.postMessage({ type: 'visibility', ...visibility })
      else local?.setVisibility(visibility)
    },
    dispose() {
      if (worker) {
        worker.onerror = worker.onmessage = null
        worker.terminate()
      }
      local?.dispose()
      layer.replaceChildren()
      paneLayer.replaceChildren()
    },
  }
}

export default function OutdoorSnow({ ambient }) {
  const layerRef = useRef(null)
  const setAmbient = useRef(null)

  useLayoutEffect(() => {
    const layer = layerRef.current
    const aperture = layer.closest('.outdoor-snow-aperture')
    const sky = layer.closest('.outdoor-zones').querySelector('#region-done')
    const scene = layer.closest('.scene-scroll')
    const room = scene.querySelector('#region-todo')
    const paneLayer = room.querySelector('.room-snow')
    const camera = layer.parentElement
    const renderer = connectRenderer(layer, paneLayer)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let enabled = false

    function playback() {
      renderer.setRunning(enabled && !motion.matches && !document.hidden)
    }
    function measure() {
      aperture.style.setProperty('--snow-sky-height', sky.getBoundingClientRect().height + 'px')
      const width = layer.clientWidth, height = layer.clientHeight
      if (!width || !height) return
      // A large completion star can make the outdoor scene several screens
      // tall. Limit the backing bitmap while retaining CSS-pixel trajectories.
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 8192 / Math.max(width, height), Math.sqrt(8_000_000 / (width * height)))
      const glass = paneLayer.getBoundingClientRect()
      const field = layer.getBoundingClientRect()
      // At the city/room handoff the camera's bottom rests at the room ceiling.
      // Both surfaces share the facade drift, which cancels in this offset.
      const pane = {
        x: glass.left - field.left,
        y: camera.getBoundingClientRect().bottom - field.top + (glass.top - room.getBoundingClientRect().top),
        width: glass.width, height: glass.height,
      }
      renderer.resize({ width, height, ratio, viewportHeight: scene.clientHeight, pane })
    }
    setAmbient.current = value => { enabled = value; playback() }
    measure()
    const sizes = new ResizeObserver(measure)
    sizes.observe(layer)
    sizes.observe(sky)
    sizes.observe(scene)
    sizes.observe(room)
    sizes.observe(paneLayer)
    // Observe the actual openings. The city canvas can still have a large
    // bounding box after the city wall has clipped it entirely out of view.
    const paneAperture = paneLayer.parentElement
    let visibility = { outdoor: true, windowPane: true }
    const openings = window.IntersectionObserver && new IntersectionObserver(entries => {
      const next = { ...visibility }
      for (const entry of entries) {
        if (entry.target === aperture) next.outdoor = entry.isIntersecting
        else next.windowPane = entry.isIntersecting
      }
      visibility = next
      renderer.setVisibility(next)
    }, { root: scene, rootMargin: '96px 0px' })
    openings?.observe(aperture)
    openings?.observe(paneAperture)
    window.addEventListener('resize', measure)
    document.addEventListener('visibilitychange', playback)
    motion.addEventListener('change', playback)
    return () => {
      sizes.disconnect()
      openings?.disconnect()
      window.removeEventListener('resize', measure)
      document.removeEventListener('visibilitychange', playback)
      motion.removeEventListener('change', playback)
      setAmbient.current = null
      renderer.dispose()
    }
  }, [])
  useLayoutEffect(() => { setAmbient.current?.(ambient) }, [ambient])
  return <div className="outdoor-snow-aperture" aria-hidden="true">
    <div className="outdoor-snow-camera">
      <div className="outdoor-snow" ref={layerRef} />
    </div>
  </div>
}
