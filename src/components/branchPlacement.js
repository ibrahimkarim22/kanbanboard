// Work in the drawing's local CSS pixels. Scrolling moves the drawing but
// never changes its silhouette. Only the final pin position is normalized.
const clamp = (n, low, high) => Math.min(high, Math.max(low, n))

function clipEdge(points, axis, limit, keepGreater) {
  const result = []
  let prior = points.at(-1)
  for (const point of points) {
    const a = keepGreater ? prior[axis] >= limit : prior[axis] <= limit
    const b = keepGreater ? point[axis] >= limit : point[axis] <= limit
    if (a !== b) {
      const t = (limit - prior[axis]) / (point[axis] - prior[axis])
      result.push({ x: prior.x + t * (point.x - prior.x), y: prior.y + t * (point.y - prior.y) })
    }
    if (b) result.push(point)
    prior = point
  }
  return result
}

// On narrow screens the city heading shares a strip of the upper foliage.
// Keep room for its actual letters wherever a hanging glass or caption
// would cover them. The exposed portion to the right is still usable.
function clearHeading(outlines, field, frame, glass, card) {
  const label = field.closest('.tree-region').querySelector('.zone-label')
  if (getComputedStyle(label).position !== 'relative') return outlines
  const glassBottom = glass * 1.1
  const footprints = [
    { half: glass * .42, top: glass * .23, bottom: glassBottom },
    { half: card / 2, top: glassBottom, bottom: glassBottom + 49 },
  ]
  for (const line of label.querySelectorAll('.zone-name, .zone-count')) {
    const text = document.createRange()
    text.selectNodeContents(line)
    const rect = text.getBoundingClientRect()
    for (const footprint of footprints) {
      const right = rect.right - frame.left + footprint.half + glass * .056 + 4
      const top = rect.top - frame.top - footprint.bottom - 4
      const bottom = rect.bottom - frame.top - footprint.top + 4
      outlines = outlines.flatMap(outline => {
        if (outline.every(p => p.y <= top) || outline.every(p => p.y >= bottom) || outline.every(p => p.x >= right)) return [outline]
        const middle = clipEdge(clipEdge(outline, 'y', top, true), 'y', bottom, false)
        return [clipEdge(outline, 'y', top, false), clipEdge(outline, 'y', bottom, true),
          clipEdge(middle, 'x', right, true)].filter(part => part.length >= 3)
      })
    }
  }
  return outlines
}

// Pins below the city field's original top keep their stored coordinates.
// Negative y measures just the upper extension, from the city to the tip.
export function pinToPixels({ width, height, above = 0 }, { x, y }) {
  return { x: x * width, y: y * (y < 0 ? above : height) }
}

export function pixelsToPin({ width, height, above }, { x, y }) {
  return { x: x / width, y: y / (y < 0 && above ? above : height) }
}

export function measureBranches(field, crown) {
  const frame = field.getBoundingClientRect()
  const above = crown ? Math.max(0, frame.top - crown.getBoundingClientRect().top) : 0
  const size = getComputedStyle(field, '::before')
  const card = parseFloat(size.width)
  const glass = parseFloat(size.height)
  const mobileCrop = Number.parseFloat(getComputedStyle(field).getPropertyValue('--tree-art-zoom')) > 1
  // The painted bough may extend beyond the screen. Clip the interactive
  // pin area to the actual scrollport, including its scrollbar gutter.
  const scene = mobileCrop ? field.closest('.scene-scroll') : null
  const port = scene?.getBoundingClientRect()
  const left = port ? Math.max(0, port.left + scene.clientLeft - frame.left) : 0
  const right = port ? Math.min(frame.width, port.left + scene.clientLeft + scene.clientWidth - frame.left) : frame.width
  const half = card / 2 + 2
  const minPinX = left + half + glass * .056
  const maxPinX = right - half + glass * .056
  const polygons = []
  const faces = [...field.querySelectorAll('.tree-branch-face'), ...(crown?.querySelectorAll('.tree-branch-face') ?? [])]
  for (const path of faces) {
    const matrix = path.getScreenCTM()
    if (!matrix) continue
    const length = path.getTotalLength()
    let outline = []
    for (let i = 0; i < 180; i++) {
      const p = path.getPointAtLength(length * i / 180).matrixTransform(matrix)
      outline.push({ x: p.x - frame.left, y: p.y - frame.top })
    }
    outline = clipEdge(outline, 'x', minPinX, true)
    outline = clipEdge(outline, 'x', maxPinX, false)
    outline = clipEdge(outline, 'y', 18 - above, true)
    outline = clipEdge(outline, 'y', frame.height - glass * 1.1 - 53, false)
    if (outline.length > 2) polygons.push(outline)
  }
  const usable = crown ? clearHeading(polygons, field, frame, glass, card) : polygons
  return { width: frame.width, height: frame.height, above, glass, card, polygons: usable,
    mobileCrop, minPinX, maxPinX }
}

function closestFoliage({ polygons }, point) {
  let nearest = point
  let distance = Infinity
  for (const outline of polygons) {
    let inside = false
    let a = outline.at(-1)
    for (const b of outline) {
      const dx = b.x - a.x, dy = b.y - a.y
      if ((a.y > point.y) !== (b.y > point.y) && point.x < a.x + dx * (point.y - a.y) / dy) inside = !inside
      const t = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
      const x = a.x + t * dx, y = a.y + t * dy
      const d = (point.x - x) ** 2 + (point.y - y) ** 2
      if (d < distance) { nearest = { x, y, edge: outline }; distance = d }
      a = b
    }
    if (inside) return point
  }
  return nearest
}

function insideOutline(outline, x, y) {
  let inside = false
  let a = outline.at(-1)
  for (const b of outline) {
    if ((a.y > y) !== (b.y > y) && x < a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y)) inside = !inside
    a = b
  }
  return inside
}

function seatPin(point, geometry) {
  if (point.edge) {
    // An SVG curve can bow slightly away from its sampled outline. Set the
    // small brass ring just inside the paper when a drop lands on an edge.
    const towardCenter = Math.atan2(geometry.height / 2 - point.y, geometry.width / 2 - point.x)
    for (const turn of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const angle = towardCenter + turn * Math.PI / 4
      const x = point.x + 4 * Math.cos(angle), y = point.y + 4 * Math.sin(angle)
      if (insideOutline(point.edge, x - 1, y) && insideOutline(point.edge, x + 1, y) &&
          insideOutline(point.edge, x, y - 1) && insideOutline(point.edge, x, y + 1)) {
        return pixelsToPin(geometry, { x, y })
      }
    }
  }
  return pixelsToPin(geometry, point)
}

export function placePin(geometry, desired, neighbors = []) {
  if (!geometry) return desired
  const { card, glass } = geometry
  const pixel = point => pinToPixels(geometry, point)
  if (geometry.mobileCrop && !geometry.polygons.length) {
    // During a resize the measured foliage can briefly be empty. Never
    // send a saved desktop pin outside the available mobile viewport.
    const point = pixel(desired)
    const { minPinX, maxPinX, width, height, above } = geometry
    return pixelsToPin(geometry, {
      x: minPinX <= maxPinX ? clamp(point.x, minPinX, maxPinX) : width / 2,
      y: clamp(point.y, 18 - (above || 0), Math.max(18, height - glass * 1.1 - 53)),
    })
  }
  const origin = closestFoliage(geometry, pixel(desired))
  if (!neighbors.length) return seatPin(origin, geometry)

  // Prefer the exact pin. Only search the surrounding foliage when the glass
  // or its caption would substantially cover a neighbor. On a full tree take
  // the least crowded nearby point without moving anyone else's ornament.
  const occupied = neighbors.map(pixel)
  const spanX = card * .85, spanY = glass * 1.1 + 36
  function overlap(p) {
    let cost = 0
    for (const other of occupied) {
      const dx = Math.abs(p.x - other.x) / spanX
      const dy = Math.abs(p.y - other.y) / spanY
      if (dx < 1 && dy < 1) cost += (1 - dx) * (1 - dy)
    }
    return cost
  }
  let best = origin
  let bestScore = overlap(origin) * spanY * 4
  const step = Math.max(12, glass * .22)
  for (let ring = 1; ring <= 10 && ring * step < bestScore; ring++) {
    const radius = ring * step
    for (let i = 0; i < 16; i++) {
      const angle = (i + ring * .37) * Math.PI / 8
      const probe = { x: origin.x + radius * Math.cos(angle), y: origin.y + radius * Math.sin(angle) }
      const p = closestFoliage(geometry, probe)
      const score = Math.hypot(p.x - origin.x, p.y - origin.y) + overlap(p) * spanY * 4
      if (score < bestScore) { best = p; bestScore = score }
    }
  }
  return seatPin(best, geometry)
}

// Responsive display positions are derived from, never written into, the
// saved pins. Reserve already-visible ornaments first. Only then find room
// for ornaments displaced by the crop, so several desktop edge positions
// do not all collapse onto the exact same point on a phone.
export function projectVisiblePins(geometry, tasks, positions) {
  const result = new Map()
  const displaced = []
  for (const task of tasks) {
    const desired = positions.get(task.id)
    const fitted = placePin(geometry, desired)
    if (geometry?.mobileCrop) {
      const a = pinToPixels(geometry, desired)
      const b = pinToPixels(geometry, fitted)
      if (Math.hypot(a.x - b.x, a.y - b.y) > 1) {
        displaced.push({ id: task.id, desired })
        continue
      }
    }
    result.set(task.id, fitted)
  }
  const occupied = [...result.values()]
  for (const { id, desired } of displaced) {
    const fitted = placePin(geometry, desired, occupied)
    result.set(id, fitted)
    occupied.push(fitted)
  }
  return result
}
