// The painting and the packer share the same five points and five notches.
// Geometry is in units of the star's width, relative to its optical center.
export const starRatio = .92
export const starCenterY = .47
export const starVertices = [
  [.5, .008], [.655, .27], [.993, .334], [.795, .546], [.866, .99],
  [.50, .78], [.124, .985], [.205, .542], [.007, .342], [.344, .278],
]
const rays = starVertices.map(([x, y]) => [x - .5, (y - starCenterY) * starRatio])
const edges = rays.map(([x, y], i) => {
  const [nextX, nextY] = rays[(i + 1) % rays.length]
  return { x, y, nextX, nextY, area: x * nextY - y * nextX }
})
const notches = rays.filter((_, i) => i % 2 === 1)
// Useful room for the empty-state hint and a forgiving pointer target.
const minimumWidth = 150

function widthAt(x, y) {
  for (const edge of edges) {
    if (edge.x * y - edge.y * x >= -1e-8 && x * edge.nextY - y * edge.nextX >= -1e-8) {
      return (x * (edge.nextY - edge.y) - y * (edge.nextX - edge.x)) / edge.area
    }
  }
  return 0
}

function widthForBox({ x, y, w, h }) {
  // Allow for the painted corner rounding and keep the lettering off the edge.
  const left = x - 7, right = x + w + 7, top = y - 7, bottom = y + h + 7
  let width = Math.max(widthAt(left, top), widthAt(right, top), widthAt(left, bottom), widthAt(right, bottom))
  // A rectangle can straddle a concave notch even with all four corners in gold.
  // Also include the furthest point of its intersection with each notch ray.
  for (const [dx, dy] of notches) {
    if (dx === 0 && (left > 0 || right < 0)) continue
    const nearX = dx === 0 ? -Infinity : Math.min(left / dx, right / dx)
    const farX = dx === 0 ? Infinity : Math.max(left / dx, right / dx)
    const near = Math.max(0, nearX, Math.min(top / dy, bottom / dy))
    const far = Math.min(farX, Math.max(top / dy, bottom / dy))
    if (far >= near) width = Math.max(width, far)
  }
  return width
}

function inclination(id) {
  let hash = 2166136261
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  // Nearby IDs often differ only in their final digit.
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507)
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909)
  hash ^= hash >>> 16
  return (hash >>> 0) / 4294967296
}

function placeName(label, occupied, available, size) {
  const { w, h } = label
  const skew = inclination(label.id) - .5
  const gapX = 11, gapY = 3
  const angle = occupied.length * 2.39996 + skew
  const targetX = Math.cos(angle) * Math.min(available, size) * .17
  const targetY = Math.sin(angle) * size * .15
  const stagger = 7 + Math.abs(skew) * 16
  const minX = -available / 2
  const maxX = available / 2 - w
  let best = null
  let bestScore = Infinity

  function tryAt(left, top) {
    const x = Math.max(minX, Math.min(maxX, left)), y = top
    if (occupied.some(b => x + .01 < b.x + b.w + gapX && x + w + gapX > b.x + .01 &&
      y + .01 < b.y + b.h + gapY && y + h + gapY > b.y + .01)) return
    const box = { x, y, w, h }
    // First fit the real box in the smallest silhouette. A gentle directional
    // preference breaks ties between similarly compact spaces on the gold.
    const score = Math.max(size, widthForBox(box))
      + .075 * Math.hypot(x + w / 2 - targetX, y + h / 2 - targetY)
    if (score < bestScore) {
      bestScore = score
      best = box
    }
  }

  if (!occupied.length) {
    // The broadest part is slightly above the optical center. A wide first
    // title can fit between the star's arms with much less surrounding gold.
    for (let i = 0; i <= 8; i++) tryAt(-w / 2, -h / 2 - i * w / 40)
    return best
  }
  // Attach candidates to the free sides of earlier names. Offset their baselines
  // and horizontal centers so neither the result nor its reading order is a grid.
  tryAt(targetX - w / 2, targetY - h / 2)
  for (const b of occupied) {
    const above = b.y - h - gapY, below = b.y + b.h + gapY
    const middle = b.x + (b.w - w) / 2
    for (const x of [targetX - w / 2, middle - stagger, middle + stagger, middle - w * .5, middle + w * .5]) {
      tryAt(x, above)
      tryAt(x, below)
    }
    const beside = b.y + (b.h - h) / 2 + stagger * .65
    tryAt(b.x - w - gapX, beside)
    tryAt(b.x + b.w + gapX, beside)
  }
  return best
}

// The optical center need not coincide with the first name. Move the group
// together to fit the gold around the existing lettering without shuffling it.
function centerGroup(positions, availableWidth, width) {
  const boxes = [...positions.values()]
  if (!boxes.length || width <= minimumWidth) return width
  const minX = -availableWidth / 2 - Math.min(...boxes.map(b => b.x))
  const maxX = availableWidth / 2 - Math.max(...boxes.map(b => b.x + b.w))
  let dx = 0, dy = 0
  for (let step = Math.max(4, width / 8); step >= 1; step /= 2) {
    const startX = dx, startY = dy
    for (const x of [startX - step, startX, startX + step]) {
      if (x < minX || x > maxX) continue
      for (const y of [startY - step, startY, startY + step]) {
        let needed = minimumWidth
        for (const box of boxes) {
          needed = Math.max(needed, widthForBox({ ...box, x: box.x + x, y: box.y + y }))
          if (needed >= width) break
        }
        if (needed < width) { width = needed; dx = x; dy = y }
      }
    }
  }
  if (dx || dy) {
    for (const [id, b] of positions) positions.set(id, { ...b, x: b.x + dx, y: b.y + dy })
  }
  return width
}

function pack(labels, availableWidth, retained = new Map()) {
  const positions = new Map()
  const occupied = []
  let width = minimumWidth
  const pending = []
  function add(id, box) {
    occupied.push(box)
    positions.set(id, box)
    width = Math.max(width, widthForBox(box))
  }
  for (const label of labels) {
    const old = retained.get(label.id)
    if (old && old.w === label.w && old.h === label.h) add(label.id, old)
    else pending.push(label)
  }
  for (const label of pending) add(label.id, placeName(label, occupied, availableWidth, width))
  width = Math.ceil(centerGroup(positions, availableWidth, width))
  return { positions, width, height: width * starRatio }
}

export function layoutStar(labels, availableWidth, previous) {
  const stable = pack(labels, availableWidth, previous?.positions)
  if (!previous || previous.positions.size <= labels.length || !labels.length) return stable
  // Removing a remote arm of the constellation should release that space.
  // For small holes keep the other names attached to their original spots.
  const compact = pack(labels, availableWidth)
  return compact.width + 8 < stable.width ? compact : stable
}
