import { treeRailwayRoute } from './treeRailwayRoute.js'

const dwell = 4
const departureNotice = 1
const acceleration = 1.4
const halfGauge = 3.3
// Distances along the artwork baseline, between the rear and front groups of axles.
const axleSupports = { engine: [-19, 28], tender: [-11, 11], coach: [-27.5, 27.5] }

function distance(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}

// Sample in stage pixels, once per layout. The same arc-length table locates
// the wheels, the rails and evenly spaced sleepers along each crossing.
function sampleCurves(curves) {
  let length = 0
  const samples = []
  for (const [a, b, c, d] of curves) {
    const steps = Math.max(4, Math.ceil((distance(a, b) + distance(b, c) + distance(c, d)) / 6))
    for (let i = samples.length ? 1 : 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t
      const x = u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0]
      const y = u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1]
      const dx = u * u * (b[0] - a[0]) + 2 * u * t * (c[0] - b[0]) + t * t * (d[0] - c[0])
      const dy = u * u * (b[1] - a[1]) + 2 * u * t * (c[1] - b[1]) + t * t * (d[1] - c[1])
      const norm = Math.hypot(dx, dy) || 1
      const last = samples.at(-1)
      if (last) length += Math.hypot(x - last.x, y - last.y)
      samples.push({ x, y, dx: dx / norm, dy: dy / norm, length })
    }
  }
  return samples
}

function atDistance(samples, length) {
  let lo = 0, hi = samples.length - 1
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1
    if (samples[mid].length > length) hi = mid
    else lo = mid
  }
  const a = samples[lo], b = samples[hi]
  const t = (length - a.length) / (b.length - a.length || 1)
  return {
    x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t,
    dx: a.dx + (b.dx - a.dx) * t, dy: a.dy + (b.dy - a.dy) * t,
  }
}

function offsetPoint({ x, y, dx, dy }, offset) {
  return (x - dy * offset).toFixed(1) + ' ' + (y + dx * offset).toFixed(1)
}

function drawTrack(samples, start, scale, floating) {
  const gauge = halfGauge * scale, pitch = 13 * scale
  const rails = [gauge, -gauge].map(offset =>
    'M' + samples.map(sample => offsetPoint(sample, offset)).join('L')).join('')
  let sleepers = ''
  for (let s = (pitch - start % pitch) % pitch; s < samples.at(-1).length; s += pitch) {
    const point = atDistance(samples, s)
    sleepers += 'M' + offsetPoint(point, gauge * 1.65) + 'L' + offsetPoint(point, -gauge * 1.65)
  }
  // A few glints hang from the levitating track. Space them along its actual
  // length so the illuminated brass follows the same grade as the wheels.
  const glints = []
  if (floating) {
    const length = samples.at(-1).length
    const clusters = Math.max(2, Math.min(6, Math.floor(length / (220 * scale))))
    for (let i = 0; i < clusters; i++) {
      const p = atDistance(samples, length * ((i + .52) / clusters))
      glints.push({ x: p.x, y: p.y + (i % 2 ? 12 : 16) * scale, size: (i % 2 ? .7 : 1) * scale })
    }
  }
  return { rails, sleepers, glints }
}

export function trainScale(width) {
  return Math.min(1.37, Math.max(.57, width / 1210))
}

export function buildRailway(layout) {
  const scale = trainScale(layout.width)
  const cars = [
    { kind: 'engine', offset: 0 }, { kind: 'tender', offset: 80 },
    ...Array.from({ length: 2 }, (_, i) => ({ kind: 'coach', offset: 157 + i * 96 })),
  ]
  const speed = 240 * scale
  const tailOffset = cars.at(-1).offset * scale
  // Let the last wheels and the drifting smoke clear the edge naturally.
  const clearance = 105 * scale
  const trackScale = Math.max(.76, scale)
  const route = treeRailwayRoute(layout)
  let length = 0
  const legs = route.map((run, index) => {
    const samples = sampleCurves(run.curves)
    const first = samples[0], last = samples.at(-1)
    const previous = route.at(index - 1)
    const entry = length
    const start = entry + (previous.continues ? 0 : clearance / Math.abs(first.dx))
    const end = start + last.length
    const exit = end + (run.continues ? 0 : clearance / Math.abs(last.dx))
    // The gap accommodates the entire consist, even when it's longer than the
    // phone screen. An open end has no rail connecting it to the next crossing.
    length = exit + (run.continues ? 0 : tailOffset + .45 * speed)
    // The near rail is always the lower one on screen, including westbound passes.
    const offset = Math.sign(first.dx) * halfGauge * trackScale
    const runningRail = samples.map(p => ({ ...p, x: p.x - p.dy * offset, y: p.y + p.dx * offset }))
    return { depth: run.depth, trestle: run.trestle, runningRail, start, end, entry, exit, track: drawTrack(samples, start, trackScale, run.floating) }
  })
  const travel = length / speed
  return { legs, cars, scale, trackScale, length, speed, travel, duration: dwell + travel + acceleration }
}

export function engineDistance(journey, seconds) {
  const t = seconds % journey.duration - dwell
  if (t <= 0) return 0
  const remaining = journey.travel + acceleration - t
  let time = t - acceleration / 2
  if (t < acceleration) time = t * t / (2 * acceleration)
  else if (remaining < acceleration) time = journey.travel - remaining * remaining / (2 * acceleration)
  return journey.speed * time
}

export function stationSignalAspect(journey, seconds) {
  const elapsed = seconds % journey.duration
  // Clear the signal while the train is still at the platform. Restore red
  // when the returning locomotive starts braking for its stop.
  return elapsed >= dwell - departureNotice && elapsed < journey.duration - acceleration ? 'green' : 'red'
}

function runningRailPoint(rail, distance) {
  const end = rail.at(-1)
  if (distance >= 0 && distance <= end.length) return atDistance(rail, distance)
  const p = distance < 0 ? rail[0] : end
  const extra = distance - p.length
  return { x: p.x + p.dx * extra, y: p.y + p.dy * extra }
}

export function vehiclePosition(journey, distance, kind = 'engine') {
  const s = (distance % journey.length + journey.length) % journey.length
  const leg = journey.legs.find(leg => s >= leg.entry && s < leg.exit)
  if (!leg) return null
  // A rigid wheelbase follows a chord of the rail as it crests a slope.
  const [rear, front] = axleSupports[kind]
  const rearOffset = rear * journey.scale
  const a = runningRailPoint(leg.runningRail, s - leg.start + rearOffset)
  const b = runningRailPoint(leg.runningRail, s - leg.start + front * journey.scale)
  const span = Math.hypot(b.x - a.x, b.y - a.y)
  const dx = (b.x - a.x) / span, dy = (b.y - a.y) / span
  return { x: a.x - dx * rearOffset, y: a.y - dy * rearOffset, dx, dy, depth: leg.depth }
}
