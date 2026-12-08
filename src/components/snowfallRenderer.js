// Diameter and fall speed are in CSS pixels. Each depth keeps its own brush,
// wind variation and opacity independent of the display's pixel density.
const depths = [
  { share: .55, size: [3, 7], speed: [29, 54], opacity: [.36, .72], width: .36, core: .24 },
  { share: .34, size: [6, 13], speed: [58, 98], opacity: [.58, .9], width: .56, core: .36 },
  { share: .11, size: [13, 25], speed: [103, 158], opacity: [.6, .94], width: .78, core: .31 },
]
const between = ([low, high]) => low + Math.random() * (high - low)
const paintInterval = 1000 / 60

function snowBrush(canvas, { width, core }, angle) {
  const stamp = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(48, 48)
    : canvas.ownerDocument.createElement('canvas')
  stamp.width = stamp.height = 48
  const ctx = stamp.getContext('2d')
  ctx.translate(24, 24)
  ctx.rotate(angle)
  ctx.scale(width, 1)
  const ink = ctx.createRadialGradient(0, 0, 0, 0, 0, 23)
  ink.addColorStop(0, '#fff')
  ink.addColorStop(core, '#f7fbfff2')
  ink.addColorStop(.64, '#e0edff8c')
  ink.addColorStop(1, '#daeaff00')
  ctx.fillStyle = ink
  ctx.fillRect(-23, -23, 46, 46)
  return stamp
}

export function createSnowfallRenderer(canvas, paneCanvas) {
  const ctx = canvas.getContext('2d')
  const paneCtx = paneCanvas?.getContext('2d')
  if (!ctx || (paneCanvas && !paneCtx)) throw new Error('Could not initialize the snowfall canvas')
  const layers = depths.map(depth => ({
    ...depth, brushes: [.37, .55, .73].map(angle => snowBrush(canvas, depth, angle)), flakes: [], target: 0,
  }))
  let viewWidth = 0, viewHeight = 0, fieldHeight = 0, screenHeight = 0, pixelRatio = 1
  let pane = null
  let trimTimer
  let windTime = 0, previousFrame = 0, nextPaintAt = 0, frame = null
  let running = false, outdoorVisible = true, paneVisible = true

  function startFall(flake, y) {
    flake.sourceX = flake.column * viewWidth
    flake.y = y
    // Edge streams drift less. This keeps snow on both sides of a narrow
    // screen without introducing a second source halfway down its right edge.
    flake.margin = Math.min(flake.sourceX, viewWidth - flake.sourceX)
    const screenDrift = (screenHeight + 2 * flake.size) * (flake.drift + .12)
    flake.windScale = Math.min(1, .75 * flake.margin / screenDrift)
    flake.travel = 0
  }

  function populate(initial) {
    const perScreen = Math.max(25, Math.min(210, Math.round(viewWidth * screenHeight / 7200)))
    for (const layer of layers) {
      layer.target = Math.round(Math.round(layer.share * perScreen) * fieldHeight / screenHeight)
      while (layer.flakes.length < layer.target) {
        const flake = {
          column: Math.random(),
          phase: Math.random() * Math.PI * 2, drift: between([.30, .68]),
          size: between(layer.size), opacity: between(layer.opacity), speed: between(layer.speed),
          brush: layer.brushes[Math.floor(Math.random() * layer.brushes.length)],
        }
        // Pre-fill once so the first view already has falling snow. Additional
        // streams after a resize enter at staggered times from above the glass.
        startFall(flake, initial ? Math.random() * fieldHeight : -flake.size - Math.random() * flake.speed)
        layer.flakes.push(flake)
      }
    }
  }

  function windTravel(flake, from, to) {
    const gust = (Math.cos(.75 * from + flake.phase) - Math.cos(.75 * to + flake.phase)) * (.12 / .75)
    return flake.speed * flake.windScale * (flake.drift * (to - from) + gust)
  }

  function horizontalPosition(flake) {
    // Keep the original wind through the first screen of travel. Beyond it,
    // ease toward the lateral limit so a long fall stays within its stream.
    const freeTravel = .75 * flake.margin
    if (flake.travel <= freeTravel) return flake.sourceX - flake.travel
    const remaining = flake.margin - freeTravel
    const extra = flake.travel - freeTravel
    return flake.sourceX - freeTravel - remaining * extra / (remaining + extra)
  }

  function paint(seconds = 0) {
    if (outdoorVisible) ctx.clearRect(0, 0, viewWidth, viewHeight)
    const drawPane = pane && paneVisible
    if (drawPane) paneCtx.clearRect(0, 0, pane.width, pane.height)
    const nextTime = windTime + seconds
    for (const layer of layers) {
      for (let i = layer.flakes.length - 1; i >= 0; i--) {
        const flake = layer.flakes[i]
        const { size, speed } = flake
        // Integrate the wind over elapsed time even if a frame was missed.
        flake.travel += windTravel(flake, windTime, nextTime)
        flake.y += speed * seconds
        let x = horizontalPosition(flake)
        if (seconds > 0 && (flake.y > fieldHeight + size || x < -size || x > viewWidth + size)) {
          // Retire excess streams only while their brushes are out of view.
          if (layer.flakes.length > layer.target) {
            layer.flakes.splice(i, 1)
            continue
          }
          const overshoot = Math.max(0, flake.y - fieldHeight - size) % (fieldHeight + 2 * size)
          startFall(flake, -size + overshoot)
          // Include any portion of the new fall that elapsed between paints.
          flake.travel = windTravel(flake, nextTime - overshoot / speed, nextTime)
          x = horizontalPosition(flake)
        }
        const left = x - size / 2, top = flake.y - size / 2
        if (outdoorVisible && left < viewWidth && top < viewHeight) {
          ctx.globalAlpha = flake.opacity
          ctx.drawImage(flake.brush, left, top, size, size)
        }
        // The wall hides the space between these views. Advance each flake
        // just once and expose it again wherever its brush meets the glass.
        if (drawPane && left < pane.x + pane.width && left + size > pane.x
          && top < pane.y + pane.height && top + size > pane.y) {
          paneCtx.globalAlpha = flake.opacity
          paneCtx.drawImage(flake.brush, left - pane.x, top - pane.y, size, size)
        }
      }
    }
    windTime = nextTime
  }

  function sizeSurface(surface, context, width, height, ratio) {
    const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio))
    if (surface.width !== w) surface.width = w
    if (surface.height !== h) surface.height = h
    context.setTransform(w / width, 0, 0, h / height, 0, 0)
  }

  function sizeVisibleSurfaces(trim = false) {
    // The simulation lives in CSS pixels, independent of either bitmap.
    // Release hidden graphics buffers; the next reveal paints the same flakes.
    if (outdoorVisible && viewWidth) sizeSurface(canvas, ctx, viewWidth, viewHeight, pixelRatio)
    else if (trim) sizeSurface(canvas, ctx, 1, 1, 1)
    if (paneCanvas) {
      if (paneVisible && pane) sizeSurface(paneCanvas, paneCtx, pane.width, pane.height, pixelRatio)
      else if (trim) sizeSurface(paneCanvas, paneCtx, 1, 1, 1)
    }
  }

  function resize({ width, height, ratio, viewportHeight = height, pane: nextPane }) {
    if (!(width > 0 && height > 0 && ratio > 0 && viewportHeight > 0)) return
    if (running && frame === null) advance(performance.now())
    const initial = viewWidth === 0
    viewWidth = width
    viewHeight = height
    screenHeight = viewportHeight
    pixelRatio = ratio
    pane = paneCtx && nextPane?.width > 0 && nextPane.height > 0 ? nextPane : null
    fieldHeight = pane ? Math.max(height, pane.y + pane.height) : height
    sizeVisibleSurfaces(!running)
    populate(initial)
    paint()
    schedule()
  }

  const requestFrame = typeof requestAnimationFrame === 'function'
    ? callback => requestAnimationFrame(callback)
    : callback => setTimeout(() => callback(performance.now()), 1000 / 60)
  const cancelFrame = typeof cancelAnimationFrame === 'function' ? id => cancelAnimationFrame(id) : id => clearTimeout(id)
  function advance(now) {
    if (now > previousFrame) {
      paint((now - previousFrame) / 1000)
      previousFrame = now
    }
  }
  function tick(now) {
    // Keep the 60 Hz deadlines aligned even on 144 Hz displays. A little
    // timestamp jitter at ordinary refresh rates should never cost a paint.
    const overdue = now + 1 - nextPaintAt
    if (overdue >= 0) {
      nextPaintAt += (1 + Math.floor(overdue / paintInterval)) * paintInterval
      advance(now)
    }
    frame = requestFrame(tick)
  }
  function schedule() {
    const needed = running && (outdoorVisible || (pane && paneVisible))
    if (needed && frame === null) {
      frame = requestFrame(tick)
    } else if (!needed && frame !== null) {
      cancelFrame(frame)
      frame = null
    }
  }
  function setRunning(next) {
    if (running === next) return
    const now = performance.now()
    if (next) {
      previousFrame = now
      nextPaintAt = now + paintInterval
    }
    else if (frame === null) advance(now)
    running = next
    if (!running) {
      clearTimeout(trimTimer)
      sizeVisibleSurfaces(true)
    }
    schedule()
  }
  function setVisibility({ outdoor, windowPane }) {
    if (outdoorVisible === outdoor && paneVisible === windowPane) return
    const revealing = (outdoor && !outdoorVisible) || (windowPane && !paneVisible)
    outdoorVisible = outdoor
    paneVisible = windowPane
    clearTimeout(trimTimer)
    sizeVisibleSurfaces(!running)
    if (running && (!outdoorVisible || (pane && !paneVisible))) {
      // A quick reversal at the edge can reuse its previous allocation.
      trimTimer = setTimeout(() => sizeVisibleSurfaces(true), 800)
    }
    if (revealing) {
      // Both surfaces can be hidden below the window. Resume the same
      // streams at the current time before the first visible paint.
      const now = performance.now()
      if (running && now > previousFrame) advance(now)
      else paint()
    }
    schedule()
  }
  return { resize, setRunning, setVisibility, dispose() { setRunning(false) } }
}
