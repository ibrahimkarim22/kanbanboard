import assert from 'node:assert/strict'
import test from 'node:test'
import { nextTreeTarget } from '../src/data/attachments.js'

const task = { id: 'a', status: 'todo' }
const position = { x: .478, y: .389 }
const origin = { status: task.status, ...position }
const key = (target, arrow, shift) => nextTreeTarget(task, position, target, arrow, shift)

test('arrow keys carry an ornament between active sections and the single star destination', () => {
  const progress = key(origin, 'ArrowUp')
  assert.deepEqual(progress, { status: 'progress', ...position })
  const done = key(progress, 'ArrowUp')
  assert.deepEqual(done, { status: 'done' })
  assert.equal(key(done, 'ArrowRight'), done)
  assert.equal(key(done, 'ArrowUp'), done)
  assert.equal(key(done, 'ArrowDown').status, 'progress')
  assert.equal(key(origin, 'ArrowDown'), origin)
})

test('left/right and Shift+arrow keys adjust free coordinates without affecting another ornament', () => {
  const right = key(origin, 'ArrowRight')
  assert.ok(right.x > position.x && right.x < 1)
  assert.equal(right.y, position.y)
  const higher = key(right, 'ArrowUp', true)
  assert.equal(higher.status, 'todo')
  assert.ok(higher.y < right.y)
  assert.equal(higher.x, right.x)
  assert.deepEqual(key({ ...origin, x: 1 }, 'ArrowRight'), { ...origin, x: 1 })
  assert.deepEqual(key({ ...origin, y: 0 }, 'ArrowUp', true), { ...origin, y: 0 })
})

test('completed names can be carried down, positioned on branches and returned to the star', () => {
  const name = { id: 'name', status: 'done' }
  const star = { status: 'done' }
  const move = (target, arrow) => nextTreeTarget(name, undefined, target, arrow)
  const middle = move(star, 'ArrowDown')
  assert.equal(middle.status, 'progress')
  assert.equal(typeof middle.x, 'number')
  assert.equal(typeof middle.y, 'number')
  assert.equal(move(middle, 'ArrowDown').status, 'todo')
  assert.deepEqual(move(middle, 'ArrowUp'), star)
})
