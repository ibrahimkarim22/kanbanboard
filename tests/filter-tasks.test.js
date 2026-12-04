import assert from 'node:assert/strict'
import test from 'node:test'
import { filterTasks } from '../src/boardFilters.js'

const tasks = [
  { id: '1', title: 'Sketch the library', description: '', tag: 'Design', priority: 'high' },
  { id: '2', title: 'Collect references', description: 'Try the library archives', tag: '', priority: 'low' },
  { id: '3', title: 'Book an afternoon', description: '', tag: 'Library', priority: 'medium' },
]

test('search covers title, notes and label, and preserves manual ordering', () => {
  assert.deepEqual(filterTasks(tasks, ' LIBRARY ', 'all'), tasks)
  assert.deepEqual(filterTasks(tasks, 'design', 'all'), [tasks[0]])
})

test('priority and search apply together without changing the source board', () => {
  assert.deepEqual(filterTasks(tasks, 'library', 'low'), [tasks[1]])
  assert.deepEqual(filterTasks(tasks, 'missing', 'all'), [])
  assert.deepEqual(filterTasks(tasks, '', 'all'), tasks)
})
