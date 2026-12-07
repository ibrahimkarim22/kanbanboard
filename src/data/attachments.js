import { moveTask, statuses } from './tasks.js'

const activeStatuses = statuses.filter(status => status !== 'done')
const validCoordinate = value => Number.isFinite(value) && value >= 0 && value <= 1
const validPosition = (point, status) => point && validCoordinate(point.x) && Number.isFinite(point.y) &&
  point.y >= (status === 'progress' ? -1 : 0) && point.y <= 1
const validLegacySlot = slot => Number.isSafeInteger(slot) && slot >= 0

function nearestDistance(point, occupied) {
  let closest = Infinity
  // Retain the original spacing weights for suggested pins across screen sizes.
  // Rendering maps the saved coordinates onto the current crown and branch field.
  const fieldY = y => y < 0 ? y * .2 : y
  for (const other of occupied) {
    const dx = point.x - other.x
    const dy = fieldY(point.y) - fieldY(other.y)
    closest = Math.min(closest, dx * dx + dy * dy)
  }
  return closest
}

// New tasks start in open space on the foliage. These continuous candidates
// are only for initial placement; pointer drops retain their exact coordinates.
export function suggestPosition(status, occupied, id = '') {
  let seed = 0
  for (const char of id) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0
  const offset = (seed % 65521) / 65521
  let best = { x: .48, y: .23 }
  if (!occupied.length) return best
  let distance = -1
  for (let i = 1; i <= 64; i++) {
    const fraction = (i * .569840291 + offset) % 1
    const y = status === 'progress' && occupied.length >= 2 && fraction < .17
      ? -.26 - fraction * 3.2 : .08 + fraction * .74
    const radius = y < 0 ? .16 * (1 + y) : status === 'todo' ? .30 + y * .05 : .25 + y * .085
    const x = .5 + (((i * .754877666 + offset) % 1) * 2 - 1) * radius
    const candidate = { x, y }
    const gap = nearestDistance(candidate, occupied)
    if (gap > distance) {
      best = candidate
      distance = gap
    }
  }
  return best
}

// Older attachments recorded six hooks per bough. Preserve left/right and
// top/bottom intent, compressing sparse bough numbers into the fixed field.
const legacyPins = [
  [.50, .12], [.29, .24], [.71, .20], [.24, .60], [.50, .54], [.76, .59],
]
function legacyPosition(slot, rows) {
  const [x, localY] = legacyPins[slot % legacyPins.length]
  const row = Math.floor(slot / legacyPins.length)
  return { x, y: .04 + .88 * (rows.get(row) + localY) / rows.size }
}

export function treeLayout(tasks, saved = []) {
  const byId = new Map()
  const regions = Object.fromEntries(statuses.map(status => [status, []]))
  const hints = new Map(saved.filter(entry => entry && typeof entry.id === 'string').map(entry => [entry.id, entry]))
  for (const task of tasks) regions[task.status].push(task)

  for (const status of activeStatuses) {
    const missing = []
    const slots = new Map()
    const occupied = []
    for (const task of regions[status]) {
      const entry = hints.get(task.id)
      if (entry?.status === status && validPosition(entry, status)) {
        const point = { x: entry.x, y: entry.y }
        byId.set(task.id, point)
        occupied.push(point)
      } else if (entry?.status === status && validLegacySlot(entry.slot)) {
        slots.set(task.id, entry.slot)
      } else {
        missing.push(task.id)
      }
    }
    const rows = [...new Set([...slots.values()].map(slot => Math.floor(slot / legacyPins.length)))].sort((a, b) => a - b)
    const rowIndex = new Map(rows.map((row, i) => [row, i]))
    for (const [id, slot] of slots) {
      const point = legacyPosition(slot, rowIndex)
      if (nearestDistance(point, occupied) <= .0025) {
        missing.push(id)
        continue
      }
      byId.set(id, point)
      occupied.push(point)
    }
    for (const id of missing) {
      const point = suggestPosition(status, occupied, id)
      byId.set(id, point)
      occupied.push(point)
    }
  }
  return { regions, byId }
}

export function nextTreeTarget(task, origin, target, key, shift = false) {
  if (!shift && (key === 'ArrowUp' || key === 'ArrowDown')) {
    const index = statuses.indexOf(target.status) + (key === 'ArrowUp' ? 1 : -1)
    const status = statuses[index]
    if (!status) return target
    if (status === 'done') return { status }
    const point = status === task.status && origin ? origin : validPosition(target, target.status) ? target : origin ?? { x: .5, y: .4 }
    return { status, x: point.x, y: status === 'todo' ? Math.max(0, point.y) : point.y }
  }
  if (target.status === 'done') return target
  const change = { ArrowLeft: [-.055, 0], ArrowRight: [.055, 0], ArrowUp: [0, -.055], ArrowDown: [0, .055] }[key]
  if (!change) return target
  const clamp = (value, min) => Math.max(min, Math.min(1, value))
  return { ...target, x: clamp(target.x + change[0], 0), y: clamp(target.y + change[1], target.status === 'progress' ? -1 : 0) }
}

// Save active coordinates with the same task write and concurrency check. A
// first edit also materializes any legacy positions calculated at read time.
export function withAttachments(board, nextTasks, placements = new Map()) {
  const previous = treeLayout(board.tasks, board.attachments).byId
  const oldStatus = new Map(board.tasks.map(task => [task.id, task.status]))
  const hints = []
  for (const { id, status } of nextTasks) {
    if (status === 'done') continue
    const point = placements.get(id) ?? (oldStatus.get(id) === status ? previous.get(id) : null)
    if (point) hints.push({ id, status, x: point.x, y: point.y })
  }
  const { byId } = treeLayout(nextTasks, hints)
  const attachments = nextTasks.filter(task => task.status !== 'done')
    .map(({ id, status }) => ({ id, status, ...byId.get(id) }))
  return { ...board, tasks: nextTasks, attachments }
}

export function moveOnTree(board, id, status, beforeId = null, position, swapId) {
  const sourceIndex = board.tasks.findIndex(task => task.id === id)
  const source = board.tasks[sourceIndex]
  if (!source || !statuses.includes(status)) throw new Error('The task or destination section is no longer available.')
  if (position != null && !validPosition(position, status)) throw new Error('Choose a valid position on the tree.')
  const placements = new Map()
  let tasks = board.tasks
  if (swapId != null) {
    const neighborIndex = tasks.findIndex(task => task.id === swapId)
    const neighbor = tasks[neighborIndex]
    if (!neighbor || neighbor.id === id || source.status !== status || neighbor.status !== status) {
      throw new Error('The tasks are no longer in the same section.')
    }
    tasks = [...tasks]
    tasks[sourceIndex] = neighbor
    tasks[neighborIndex] = source
    if (status !== 'done') {
      const { byId } = treeLayout(board.tasks, board.attachments)
      placements.set(id, byId.get(neighbor.id))
      placements.set(neighbor.id, byId.get(id))
    }
  } else {
    if (source.status !== status || beforeId != null) tasks = moveTask(tasks, id, status, beforeId)
    if (position && status !== 'done') placements.set(id, position)
  }
  return withAttachments(board, tasks, placements)
}
