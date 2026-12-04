export const statuses = ['todo', 'progress', 'done']
export const priorities = ['low', 'medium', 'high']

function taskIndex(tasks, id) {
  const index = tasks.findIndex(task => task.id === id)
  if (index < 0) throw new Error('This task is no longer on the board.')
  return index
}

function checkFields(task) {
  if (typeof task.title !== 'string' || !task.title.trim()) throw new Error('Give your task a title.')
  if (!statuses.includes(task.status)) throw new Error('Choose a valid task status.')
  if (!priorities.includes(task.priority)) throw new Error('Choose a valid task priority.')
  if (typeof task.description !== 'string' || typeof task.tag !== 'string') throw new Error('Enter text for the task notes and label.')
  return { ...task, title: task.title.trim(), tag: task.tag.trim() }
}

export function addTask(tasks, fields) {
  const id = globalThis.crypto.randomUUID?.() ??
    Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')
  const task = checkFields({ title: '', description: '', tag: '', priority: 'medium', status: 'todo', ...fields, id })
  return [...tasks, task]
}

export function changeTask(tasks, id, fields) {
  const index = taskIndex(tasks, id)
  const task = checkFields({ ...tasks[index], ...fields, id })
  if (task.status !== tasks[index].status) return [...removeTask(tasks, id), task]
  return tasks.map((existing, i) => i === index ? task : existing)
}

export function removeTask(tasks, id) {
  const index = taskIndex(tasks, id)
  return [...tasks.slice(0, index), ...tasks.slice(index + 1)]
}

export function moveTask(tasks, id, status, beforeId = null) {
  if (!statuses.includes(status)) throw new Error('Choose a valid task status.')
  const task = tasks[taskIndex(tasks, id)]
  if (beforeId === id && task.status === status) return tasks
  const rest = removeTask(tasks, id)
  const index = beforeId == null ? rest.length : taskIndex(rest, beforeId)
  if (beforeId != null && rest[index].status !== status) throw new Error('The destination task has moved.')
  return [...rest.slice(0, index), { ...task, status }, ...rest.slice(index)]
}
