import assert from 'node:assert/strict'
import test from 'node:test'
import { moveOnTree, treeLayout, withAttachments } from '../src/data/attachments.js'
import { decodeAccount, encodeAccount } from '../src/data/format.js'
import { guestRepository } from '../src/data/guest.js'
import { accountRepository } from '../src/data/account.js'
import { addTask, changeTask, removeTask } from '../src/data/tasks.js'

function sample(count) {
  return { username: '', theme: 'night', tasks: Array.from({ length: count }, (_, i) => ({
    id: 't' + i, status: ['todo', 'progress', 'done'][i % 3],
    title: 'Repeated title', description: 'notes ' + i, priority: 'medium', tag: 'Study',
  })) }
}

const located = board => treeLayout(board.tasks, board.attachments)
const drop = (board, id, status, point) => moveOnTree(board, id, status, null, point)

test('free drops preserve exact coordinates, task metadata and unrelated placements on crowded branches', () => {
  for (const count of [1, 6, 12, 20, 50]) {
    let board = sample(count)
    for (const [i, original] of [...board.tasks].entries()) {
      const prior = located(board).byId
      const point = { x: .26237 + i / 200, y: .36151 + i / 150 }
      const saved = drop(board, original.id, 'todo', point)
      const restored = decodeAccount(encodeAccount(saved))
      const after = located(restored)
      assert.deepEqual(after.byId.get(original.id), point)
      assert.deepEqual(restored.tasks.find(t => t.id === original.id), { ...original, status: 'todo' })
      for (const [id, existing] of prior) {
        if (id !== original.id) assert.deepEqual(after.byId.get(id), existing)
      }
      assert.equal(after.regions.todo.length, restored.tasks.filter(t => t.status === 'todo').length)
      assert.ok(restored.attachments.every(entry => !Object.hasOwn(entry, 'slot')))
      board = restored
    }
  }
})

test('moving within a section does not change task order; invalid coordinates cannot change the board', () => {
  const board = sample(8)
  const saved = drop(board, 't0', 'todo', { x: .123456789, y: .7654321 })
  assert.deepEqual(saved.tasks, board.tasks)
  for (const point of [{ x: NaN, y: 0 }, { x: .5, y: -1 }, { x: 2, y: .5 }, { x: '0.4', y: .5 }]) {
    assert.throws(() => drop(board, 't0', 'todo', point), /position/)
  }
  assert.equal(board.attachments, undefined)
})

test('a crown pin restores above the city field without rescaling any existing placements', () => {
  const board = sample(7)
  const first = drop(board, 't1', 'progress', { x: .62, y: .025 })
  const crown = { x: .47, y: -.815 }
  const restored = decodeAccount(encodeAccount(drop(first, 't0', 'progress', crown)))
  const positions = located(restored).byId
  assert.deepEqual(positions.get('t0'), crown)
  assert.deepEqual(positions.get('t1'), located(first).byId.get('t1'))
  assert.throws(() => drop(board, 't0', 'progress', { x: .47, y: -1.1 }), /position/)
  assert.throws(() => drop(board, 't0', 'todo', crown), /position/)
})

test('a menu reorder exchanges just the selected pair, including completed names', () => {
  const board = sample(12)
  const old = located(board).byId
  const swapped = moveOnTree(board, 't0', 'todo', null, old.get('t9'), 't9')
  const next = located(swapped).byId
  assert.deepEqual(next.get('t9'), old.get('t0'))
  assert.deepEqual(next.get('t0'), old.get('t9'))
  assert.deepEqual(swapped.tasks.filter(t => t.status === 'todo').map(t => t.id), ['t9', 't3', 't6', 't0'])
  for (const [id, point] of old) {
    if (id !== 't0' && id !== 't9') assert.deepEqual(next.get(id), point)
  }
  const star = moveOnTree(board, 't2', 'done', null, undefined, 't8')
  assert.deepEqual(star.tasks.filter(t => t.status === 'done').map(t => t.id), ['t8', 't5', 't2', 't11'])
  assert.throws(() => moveOnTree(board, 't0', 'todo', null, undefined, 't1'), /section/)
})

test('creating, deleting, editing and completing tasks preserve the positions of everyone else', () => {
  const board = sample(6)
  const before = located(board).byId
  const created = withAttachments(board, addTask(board.tasks, { title: 'Another ornament' }))
  const added = created.tasks.at(-1)
  const onStar = withAttachments(created, changeTask(created.tasks, added.id, { status: 'done', title: 'Finished' }))
  assert.equal(located(onStar).byId.has(added.id), false)
  const back = drop(onStar, added.id, 'progress', { x: .41, y: .68 })
  assert.equal(back.tasks.find(t => t.id === added.id).title, 'Finished')
  const deleted = withAttachments(back, removeTask(back.tasks, added.id))
  assert.deepEqual(located(deleted).byId, before)
})

test('legacy strings, sparse slots and corrupt hints receive reproducible positions without moving valid hints', () => {
  const board = decodeAccount({ tasks: ['Same', 'Same', 'Same', 'Same', 'Same'], inProgressTasks: ['Same'] })
  const [left, right, low, exact, corrupt] = board.tasks
  board.attachments = [
    { id: left.id, status: 'todo', slot: 1 }, { id: right.id, status: 'todo', slot: 2 },
    { id: low.id, status: 'todo', slot: 6005 }, { id: exact.id, status: 'todo', x: .6421, y: .717 },
    { id: corrupt.id, status: 'todo', x: 42, y: .5 }, { id: 'deleted', status: 'todo', slot: 77 },
  ]
  const old = JSON.stringify(board)
  const positions = located(board).byId
  assert.equal(positions.size, board.tasks.length)
  assert.deepEqual(positions.get(exact.id), { x: .6421, y: .717 })
  assert.ok(positions.get(left.id).x < positions.get(right.id).x)
  assert.ok(positions.get(left.id).y < positions.get(low.id).y)
  assert.equal(new Set([...positions.values()].map(p => p.x + ':' + p.y)).size, board.tasks.length)
  const migrated = withAttachments(board, board.tasks)
  assert.deepEqual(located(decodeAccount(encodeAccount(migrated))).byId, positions)
  assert.equal(JSON.stringify(board), old)
})

test('legacy hook positions take priority over tasks with no placement history', () => {
  const tasks = sample(22).tasks.map(task => ({ ...task, status: 'todo' }))
  const previous = tasks.at(-1)
  const hint = [{ id: previous.id, status: 'todo', slot: 0 }]
  const onlyLegacy = treeLayout([previous], hint)
  const mixed = treeLayout(tasks, hint)
  assert.deepEqual(mixed.byId.get(previous.id), onlyLegacy.byId.get(previous.id))
})

test('guest and signed-in repositories round-trip coordinates atomically and reject stale position-only saves', async () => {
  let raw = encodeAccount(sample(4))
  let guestData = JSON.stringify(raw)
  const guest = guestRepository({ getItem: () => guestData, setItem: (_, value) => { guestData = value } })
  const account = accountRepository({
    readDocument: () => raw, checkOwner() {},
    transact: check => check(raw, fields => { raw = { ...raw, ...fields } }),
  })
  for (const repo of [guest, account]) {
    const original = await repo.read()
    const next = drop(original, 't0', 'todo', { x: .2954, y: .711 })
    await repo.save(original, next, () => {})
    const restored = await repo.read()
    assert.deepEqual(located(restored).byId.get('t0'), { x: .2954, y: .711 })
    await assert.rejects(async () => repo.save(original, original, () => {}), { code: 'board-conflict' })
  }
})
