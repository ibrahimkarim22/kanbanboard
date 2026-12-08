import assert from 'node:assert/strict'
import test from 'node:test'
import { createSnowfallRenderer } from '../src/components/snowfallRenderer.js'

function recordingSurface() {
  const flakes = []
  const brush = {
    translate() {}, scale() {}, rotate() {}, fillRect() {},
    createRadialGradient: () => ({ addColorStop() {} }),
  }
  const painter = {
    setTransform() {},
    clearRect() { flakes.length = 0 },
    drawImage(stamp, x, y, size) { flakes.push([x, y, size, this.globalAlpha]) },
  }
  const canvas = {
    getContext: () => painter,
    ownerDocument: { createElement: () => ({ getContext: () => brush }) },
  }
  return { flakes, canvas }
}

function recordSnow(throughWindow = false) {
  const { flakes, canvas } = recordingSurface()
  const window = throughWindow ? recordingSurface() : null
  return { flakes, canvas, paneFlakes: window?.flakes, paneCanvas: window?.canvas, renderer: createSnowfallRenderer(canvas, window?.canvas) }
}

function seedSnow(t, seed) {
  t.mock.method(Math, 'random', () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  })
}

test('a delayed snow frame advances each flake by the full elapsed time', t => {
  // Start at the center so every depth stays away from its wrap boundary.
  t.mock.method(Math, 'random', () => .5)
  let nextFrame
  globalThis.requestAnimationFrame = callback => { nextFrame = callback; return 1 }
  globalThis.cancelAnimationFrame = () => {}
  t.after(() => { delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame })
  const { flakes, renderer } = recordSnow()
  renderer.resize({ width: 850, height: 600, ratio: 1 })
  renderer.setRunning(true)
  const start = performance.now()
  const capture = ms => { nextFrame(start + ms); return flakes.map(flake => flake[1]) }
  const first = capture(100)
  const nextRefresh = capture(108)
  const second = capture(200), delayed = capture(600)
  for (let i = 0; i < first.length; i++) {
    const expected = (second[i] - first[i]) * 4
    assert.equal(nextRefresh[i], first[i], 'An intermediate refresh should reuse the painted snow')
    assert(expected > 0 && Math.abs(delayed[i] - second[i] - expected) < 1e-8)
  }
  renderer.dispose()
})

test('snow paints at display cadence up to 60 Hz and keeps the same trajectory at higher refresh rates', t => {
  t.mock.method(Math, 'random', () => .5)
  t.mock.method(performance, 'now', () => 0)
  let nextFrame
  globalThis.requestAnimationFrame = callback => { nextFrame = callback; return 1 }
  globalThis.cancelAnimationFrame = () => { nextFrame = null }
  t.after(() => { delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame })
  let reference
  for (const hz of [30, 60, 120, 144]) {
    const { canvas, flakes, renderer } = recordSnow()
    renderer.resize({ width: 800, height: 600, ratio: 1 })
    const paint = t.mock.method(canvas.getContext('2d'), 'clearRect')
    renderer.setRunning(true)
    for (let i = 1; i <= hz; i++) nextFrame(i * 1000 / hz + (i % 2) * .4)
    assert.equal(paint.mock.callCount(), Math.min(hz, 60), `Unexpected paint count at ${hz} Hz`)
    reference ??= flakes.slice()
    assert.equal(flakes.length, reference.length)
    flakes.forEach((flake, i) => flake.forEach((value, j) => assert(Math.abs(value - reference[i][j]) < 1e-7)))
    renderer.dispose()
    assert.equal(nextFrame, null)
  }
})

test('resizing the viewport or backing resolution preserves the existing snow field', () => {
  const { flakes, renderer } = recordSnow()
  const capture = (height, ratio) => {
    renderer.resize({ width: 900, height, ratio })
    return flakes.slice()
  }
  const original = capture(700, 1)
  assert(original.length > 0)
  const originalKeys = new Set(original.map(flake => JSON.stringify(flake)))
  assert(capture(650, 1).every(flake => originalKeys.has(JSON.stringify(flake))))
  assert.deepEqual(capture(700, 1.5), original)
  const expanded = capture(900, 1.5)
  assert(expanded.length > original.length)
  const existing = expanded.filter(flake => originalKeys.has(JSON.stringify(flake)))
  assert.deepEqual(existing, original)
  const additions = expanded.filter(flake => !originalKeys.has(JSON.stringify(flake)))
  assert(additions.every(([, top, size]) => top + size <= 0))
  renderer.dispose()
})

test('replacement flakes enter from fixed sources above the viewport', t => {
  seedSnow(t, 79)
  let tick
  globalThis.requestAnimationFrame = callback => { tick = callback; return 1 }
  globalThis.cancelAnimationFrame = () => {}
  t.after(() => { delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame })
  const { flakes, renderer } = recordSnow()
  renderer.resize({ width: 390, height: 740, ratio: 1 })
  renderer.setRunning(true)
  const start = performance.now()
  const previous = new Map(), sources = new Map()
  let repeatEntries = 0
  for (let ms = 0; ms < 65_000; ms += 32) {
    tick(start + ms)
    for (const [x, y, size, id] of flakes) {
      const prior = previous.get(id)
      if (prior && (y < prior.y - 1 || x > prior.x + size)) {
        assert(y + size < 6, 'Each replacement must enter from above the screen')
        if (sources.has(id)) {
          assert(Math.abs(x - sources.get(id)) < 6, 'The emission point must stay anchored')
          repeatEntries++
        }
        sources.set(id, x)
      }
      previous.set(id, { x, y })
    }
  }
  assert(repeatEntries > 50)
  renderer.dispose()
})

test('city flakes keep falling across the hidden wall and through the window', t => {
  seedSnow(t, 51)
  let tick
  globalThis.requestAnimationFrame = callback => { tick = callback; return 1 }
  globalThis.cancelAnimationFrame = () => {}
  const { flakes, paneFlakes, renderer } = recordSnow(true)
  t.after(() => {
    renderer.dispose()
    delete globalThis.requestAnimationFrame
    delete globalThis.cancelAnimationFrame
  })
  const pane = { x: 100, y: 500, width: 500, height: 190 }
  renderer.resize({ width: 800, height: 400, viewportHeight: 400, ratio: 1, pane })
  renderer.setRunning(true)
  const start = performance.now()
  const city = new Map(), crossings = new Set()

  for (let ms = 0; ms <= 9000; ms += 50) {
    tick(start + ms)
    for (const [x, y, size, id] of flakes) {
      assert(y < 400 + size, 'The city canvas should stop drawing flakes below its surface')
      const last = city.get(id)
      if (last && y > last.y) {
        last.speed = (y - last.y) / (ms - last.ms)
      }
      city.set(id, { x, y, ms, speed: last?.speed })
    }
    for (const [x, y, size, id] of paneFlakes) {
      assert(x > -2 * size && x < pane.width + size && y > -2 * size && y < pane.height + size,
        'Only flakes near the opening should be submitted to the window canvas')
      const last = city.get(id)
      if (!last?.speed || crossings.has(id)) continue
      const expectedDrop = last.speed * (ms - last.ms)
      assert(expectedDrop > 50, 'This flake must have crossed the wall between openings')
      assert(Math.abs(pane.y + y - last.y - expectedDrop) < .001, 'The flake must retain its city fall speed')
      assert(pane.x + x <= last.x + .001 && last.x - (pane.x + x) <= expectedDrop + .001,
        'Horizontal drift must continue from the same city position')
      crossings.add(id)
    }
  }
  assert(crossings.size > 20, 'Several distinct city flakes should reappear in the window')
})

test('moving the window aperture samples new coordinates of the same field', t => {
  seedSnow(t, 19)
  const { flakes, paneFlakes, renderer } = recordSnow(true)
  const view = { width: 600, height: 500, viewportHeight: 500, ratio: 1.5 }
  let original
  // Overlap the two views in this fixture so both can observe the exact same flakes.
  for (const pane of [{ x: 20, y: 60, width: 220, height: 270 }, { x: 210, y: 140, width: 280, height: 200 }]) {
    renderer.resize({ ...view, pane })
    if (original) assert.deepEqual(flakes, original, 'Moving the aperture should preserve every outdoor flake')
    else original = flakes.slice()
    const windowFlakes = new Map(paneFlakes.map(flake => [flake[3], flake]))
    let visible = 0
    for (const [x, y, size, id] of flakes) {
      if (x < pane.x || x + size > pane.x + pane.width || y < pane.y || y + size > pane.y + pane.height) continue
      const windowFlake = windowFlakes.get(id)
      assert(windowFlake, 'A flake within both views must be visible on each surface')
      assert(Math.abs(windowFlake[0] + pane.x - x) < 1e-8)
      assert(Math.abs(windowFlake[1] + pane.y - y) < 1e-8)
      assert.equal(windowFlake[2], size)
      visible++
    }
    assert(visible > 0)
  }
  renderer.dispose()
})

test('hidden snow surfaces skip painting and return to the same moving or frozen field', t => {
  let now = 0, id = 0, seed
  const frames = new Map()
  t.mock.method(performance, 'now', () => now)
  t.mock.method(Math, 'random', () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  })
  globalThis.requestAnimationFrame = callback => { frames.set(++id, callback); return id }
  globalThis.cancelAnimationFrame = key => frames.delete(key)
  function refresh(time) {
    now = time
    const callbacks = [...frames.values()]
    frames.clear()
    callbacks.forEach(callback => callback(time))
  }
  function makeRenderer() {
    seed = 4231
    const surface = recordSnow(true)
    surface.renderer.resize({
      width: 800, height: 400, ratio: 1,
      pane: { x: 180, y: 480, width: 440, height: 250 },
    })
    surface.renderer.setRunning(true)
    return surface
  }
  const reference = makeRenderer(), actual = makeRenderer()
  t.after(() => {
    reference.renderer.dispose()
    actual.renderer.dispose()
    delete globalThis.requestAnimationFrame
    delete globalThis.cancelAnimationFrame
  })
  function match(actualFlakes, expectedFlakes) {
    assert(expectedFlakes.length > 0)
    assert.equal(actualFlakes.length, expectedFlakes.length)
    actualFlakes.forEach((flake, i) => {
      const [x, y, size, opacity] = expectedFlakes[i]
      assert(Math.abs(flake[0] - x) < 1e-7 && Math.abs(flake[1] - y) < 1e-7)
      assert.equal(flake[2], size)
      assert.equal(flake[3], opacity)
    })
  }
  refresh(100)
  const outdoorMark = actual.flakes[0]
  actual.renderer.setVisibility({ outdoor: false, windowPane: true })
  refresh(240)
  assert.strictEqual(actual.flakes[0], outdoorMark, 'The hidden city canvas should receive no paints')
  match(actual.paneFlakes, reference.paneFlakes)

  actual.renderer.setVisibility({ outdoor: true, windowPane: false })
  const paneMark = actual.paneFlakes[0]
  refresh(400)
  assert.strictEqual(actual.paneFlakes[0], paneMark, 'The hidden window should receive no paints')
  match(actual.flakes, reference.flakes)
  actual.renderer.setVisibility({ outdoor: false, windowPane: false })
  assert.equal(frames.size, 1, 'Only the reference should be requesting display frames')
  // Let several generations of flakes pass, then turn ambient effects off
  // while both openings are hidden and spend more time in the room.
  for (let ms = 600; ms <= 120_000; ms += 200) refresh(ms)
  actual.renderer.setRunning(false)
  reference.renderer.setRunning(false)
  assert.deepEqual([actual.canvas.width, actual.canvas.height, actual.paneCanvas.width, actual.paneCanvas.height], [1, 1, 1, 1])
  refresh(300_000)
  actual.renderer.setVisibility({ outdoor: true, windowPane: true })
  assert.deepEqual([actual.canvas.width, actual.canvas.height, actual.paneCanvas.width, actual.paneCanvas.height], [800, 400, 440, 250])
  assert.equal(frames.size, 0)
  match(actual.flakes, reference.flakes)
  match(actual.paneFlakes, reference.paneFlakes)

  actual.renderer.setVisibility({ outdoor: false, windowPane: false })
  reference.renderer.setRunning(true)
  actual.renderer.setRunning(true)
  refresh(302_500)
  actual.renderer.setVisibility({ outdoor: true, windowPane: true })
  match(actual.flakes, reference.flakes)
  match(actual.paneFlakes, reference.paneFlakes)
})

test('a taller outdoor scene preserves each depth’s density and motion per screen', t => {
  t.mock.method(Math, 'random', () => .5)
  let tick
  globalThis.requestAnimationFrame = callback => { tick = callback; return 1 }
  globalThis.cancelAnimationFrame = () => {}
  t.after(() => { delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame })
  function sample(width, height, viewportHeight) {
    const { flakes, renderer } = recordSnow()
    renderer.resize({ width, height, viewportHeight, ratio: 1 })
    const depths = new Map()
    for (const [x, y, size] of flakes) {
      if (!depths.has(size)) depths.set(size, { x, y, count: 0 })
      depths.get(size).count++
    }
    renderer.setRunning(true)
    const start = performance.now()
    tick(start + 100)
    for (const [x, y, size] of flakes) {
      const depth = depths.get(size)
      depth.slope = (x - depth.x) / (y - depth.y)
    }
    renderer.dispose()
    return depths
  }
  // Cover both ends of the viewport-based density range, including high-DPI
  // desktop widths where the visible count was already capped.
  for (const [width, height] of [[220, 420], [2400, 1000]]) {
    const one = sample(width, height, height)
    const three = sample(width, 3 * height, height)
    for (const [size, depth] of one) {
      assert.equal(three.get(size).count, 3 * depth.count)
      assert(Math.abs(three.get(size).slope - depth.slope) < .001)
    }
  }
})
