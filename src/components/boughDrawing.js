import { boughProfile, wrapCord } from './boughSurface.js'

export const tones = ['red', 'blue', 'yellow']

export function boughLayers({ width, height, start, end, order, markerHeight, mobileCrop = false }) {
  const count = order === 0 ? Math.min(4, Math.max(1, Math.round(height / 175))) : Math.min(19, Math.max(2, Math.ceil(height / 260)))
  const row = height / count
  const overlap = Math.min(88, Math.max(44, row * .45))
  const layers = Array.from({ length: count }, (_, index) => {
    const first = index === 0 && order === 0
    const underCrown = order === 1 && index === 0
    const underMarker = markerHeight > 0 && index === 0
    let top = first ? 0 : underMarker ? -32 : row * index - overlap
    const bottom = row * (index + 1) + (order === 2 && index === count - 1 ? -1 : 15)
    const reach = start + (end - start) * (index + 1) / count
    // Continue the previous branch into the heading band instead of
    // pinching each mobile section into a separate treetop.
    const previousReach = start + (end - start) * index / count
    // Leave the actual apex pointed; broaden the following snowy necks so
    // the phone sees foliage instead of repeated narrow silhouettes.
    const neckFraction = order === 0 ? (mobileCrop ? .82 : .60) : .77
    let neck = first ? 0 : previousReach * neckFraction / reach
    if (underCrown) {
      // Tuck the whole neck behind the crown, above the notches in its hem.
      top = underMarker ? -44 : -72
      // Keep the snowy crown and city shoulders connected on phones.
      neck = start * (underMarker ? .76 : .55) / reach
    }
    return { x: width / 2 - reach, y: top, width: reach * 2, height: bottom - top, neck,
      profile: boughProfile(order, index), flipped: index % 2 === 1 }
  })
  return layers
}

// Each tie is [across, down, sag to the next tie], in fractions of one bough.
// High interior ties take the continuous cord behind the paper tier above it.
const crownCords = [
  [[-.05, .72, .17], [.64, .49, .10], [1.05, .30]],
  [[-.04, .34, .23], [1.05, .63]],
  [[-.04, .71, .17], [.56, .34, .20], [1.04, .52]],
  [[-.05, .46, .32], [1.05, .30]],
]
const cityCords = [
  [[-.06, .28, .27], [1.04, .61]],
  [[-.04, .68, .23], [.56, .10, .21], [1.04, .54]],
  [[-.05, .60, .24], [.73, .35, .18], [1.05, .34]],
  [[-.04, .25, .26], [.72, .56, .11], [1.04, .75]],
  [[-.04, .43, .33], [1.04, .33]],
  [[-.04, .62, .18], [.39, .45, .22], [1.04, .61]],
]
const roomCords = [
  [[-.04, .45, .28], [.38, .50, .21], [1.04, .26]],
  [[-.05, .28, .26], [.47, .50, .19], [1.06, .64]],
  [[-.04, .73, .19], [.67, .09, .24], [1.04, .57]],
  [[-.07, .28, .35], [1.04, .42]],
  [[-.04, .55, .24], [.29, .43, .28], [1.06, .34]],
  [[-.04, .48, .19], [.30, .32, .29], [1.05, .62]],
]

// Measure each sag separately so a tight turn at a tie counts toward the
// length. Every string uses the same pitch, splitting any surplus at its ends.
function socketPositions(point, stops, pitch) {
  if (!stops.length) return []
  const samples = [{ t: stops[0], length: 0 }]
  let previous = point(stops[0])
  let length = 0
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i]
    const mid = point((a + b) / 2), end = point(b)
    const span = Math.hypot(mid.x - previous.x, mid.y - previous.y) + Math.hypot(end.x - mid.x, end.y - mid.y)
    const steps = Math.max(2, Math.ceil(span / 4))
    for (let j = 1; j <= steps; j++) {
      const t = a + (b - a) * j / steps
      const next = point(t)
      length += Math.hypot(next.x - previous.x, next.y - previous.y)
      samples.push({ t, length })
      previous = next
    }
  }
  const count = Math.max(1, Math.round(length / pitch))
  const margin = (length - (count - 1) * pitch) / 2
  let index = 1
  return Array.from({ length: count }, (_, i) => {
    const distance = margin + i * pitch
    while (samples[index].length < distance) index++
    const a = samples[index - 1], b = samples[index]
    return a.t + (b.t - a.t) * (distance - a.length) / (b.length - a.length)
  })
}

export function dressBough(sheet, index, region, unit) {
  const variation = index + region.order * 3
  const routes = [crownCords, cityCords, roomCords][region.order]
  const ties = routes[index % routes.length]
  const { x, y, width, height } = sheet
  const start = ties[0][0], end = ties.at(-1)[0]
  const spans = ties.slice(1).map(([right, rightY], i) => {
    const [left, leftY, sag] = ties[i]
    return { left, leftY, right, rightY, sag }
  })
  const point = t => {
    const across = start + (end - start) * t
    const span = spans.find(s => across <= s.right) ?? spans.at(-1)
    const u = (across - span.left) / (span.right - span.left)
    const down = span.leftY * (1 - u) + u * span.rightY + 4 * span.sag * u * (1 - u)
    return { x: x + width * across, y: y + height * down }
  }
  const knots = ties.slice(1, -1).map(([across]) => (across - start) / (end - start))
  const { wire, stops, hitches } = wrapCord(sheet, point, knots)
  const bulbScale = unit * .80
  const angle = 4 * Math.sin(variation * 1.7)
  const drop = 4
  const lights = socketPositions(point, stops, 30 * unit).map((t, i) => {
    const steady = i % 2 === 1
    const color = tones[(i + variation) % tones.length]
    return { ...point(t), t, color, angle, drop, steady }
  })
  // In the room each halo is also painted into the reflected light on the
  // branches. Keep a few moving accents per strand over the steady glow.
  const accents = lights.filter((lamp, i) => !lamp.steady && (i + variation) % 3 !== 1)
  accents.forEach((lamp, i) => {
    lamp.twinkles = region.order !== 2 || accents.length === 1 || i % 5 === 1
  })
  const gauge = .91 + .17 * Math.cos(variation * 2.1)
  const activeFraction = [.68, .18, .91][region.order]
  const active = lights.reduce((best, lamp) => !lamp.steady &&
    (!best || Math.abs(lamp.t - activeFraction) < Math.abs(best.t - activeFraction)) ? lamp : best, null)
  const reach = (drop + 13) * bulbScale, radians = angle * Math.PI / 180
  return { wire, point, lights, hitches, gauge, bulbScale, variation, interactive: lights.indexOf(active),
    interactiveCenter: active && { x: active.x - reach * Math.sin(radians), y: active.y + reach * Math.cos(radians) } }
}
