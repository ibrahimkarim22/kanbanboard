import { priorities, statuses } from './tasks.js'

const columns = { tasks: 'todo', inProgressTasks: 'progress', completedTasks: 'done' }
const taskKeys = ['id', 'title', 'description', 'status', 'priority', 'tag']
const examples = [
  ['wireframe', 'Outline the homepage', 'Sketch the layout and first impressions.', 'todo', 'high', 'Design'],
  ['palette', 'Collect color references', 'Gather a few palettes for the next study.', 'todo', 'medium', 'Research'],
  ['reading', 'Update the reading list', 'Save the essays worth returning to.', 'todo', 'low', 'Personal'],
  ['icons', 'Draw a new icon set', 'Refine the strokes and small details.', 'progress', 'high', 'Design'],
  ['journal', 'Write a project entry', 'Capture the ideas behind the latest build.', 'progress', 'medium', 'Writing'],
  ['desk', 'Set up the workspace', 'A quiet corner for the work ahead.', 'done', 'low', 'Planning'],
]

export function guestBoard() {
  return {
    username: '', theme: 'night',
    tasks: examples.map(([key, title, description, status, priority, tag]) =>
      ({ id: 'example-' + key, title, description, status, priority, tag })),
  }
}

function unreadable() {
  throw new Error('This saved workspace uses an unfamiliar format. Its original data has been kept intact.')
}

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function readTaskList(tasks) {
  if (!Array.isArray(tasks)) unreadable()
  const seen = new Set()
  return tasks.map(task => {
    if (!record(task) || !taskKeys.every(key => typeof task[key] === 'string') ||
      !task.id || seen.has(task.id) || !priorities.includes(task.priority) || !statuses.includes(task.status)) unreadable()
    seen.add(task.id)
    // Preserve additional metadata on known-version records during edits.
    return { ...task }
  })
}

function legacyLists(tasks) {
  return Object.fromEntries(Object.entries(columns).map(([key, status]) =>
    [key, tasks.filter(task => task.status === status).map(task => task.title)]))
}

export function decodeAccount(raw) {
  if (raw == null) return { username: '', theme: 'night', tasks: [] }
  if (!record(raw) ||
      ('username' in raw && typeof raw.username !== 'string') ||
      ('isLight' in raw && typeof raw.isLight !== 'boolean')) unreadable()
  const username = raw.username ?? ''
  // The old UI assigned the .dark stylesheet when isLight was true.
  const theme = raw.isLight === false ? 'day' : 'night'
  if ('enchantedBoard' in raw) {
    const encoded = raw.enchantedBoard
    if (!record(encoded) || encoded.version !== 1) unreadable()
    const tasks = readTaskList(encoded.tasks)
    const mirrors = legacyLists(tasks)
    for (const key of Object.keys(columns)) {
      if (JSON.stringify(raw[key]) !== JSON.stringify(mirrors[key])) unreadable()
    }
    if ('attachments' in encoded && !Array.isArray(encoded.attachments)) unreadable()
    return { username, theme, tasks, ...(encoded.attachments && { attachments: encoded.attachments }) }
  }
  const tasks = []
  for (const [key, status] of Object.entries(columns)) {
    const list = raw[key] === undefined ? [] : raw[key]
    if (!Array.isArray(list)) unreadable()
    list.forEach((title, index) => {
      if (typeof title !== 'string') unreadable()
      tasks.push({ id: 'legacy-' + status + '-' + index, title, description: '', priority: 'medium', tag: '', status })
    })
  }
  return { username, theme, tasks }
}

export function encodeAccount(board) {
  return {
    ...legacyLists(board.tasks), username: board.username, isLight: board.theme === 'night',
    enchantedBoard: { version: 1, tasks: board.tasks, ...(board.attachments && { attachments: board.attachments }) },
  }
}

// Firestore maps can return object keys in a different order than local objects.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical)
  if (record(value)) return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
  return value
}

export function assertUnchanged(current, expected) {
  if (JSON.stringify(canonical(current)) !== JSON.stringify(canonical(expected))) {
    const error = new Error('Another session changed this board. Retry to load its latest version, then apply your change again.')
    error.code = 'board-conflict'
    throw error
  }
}
