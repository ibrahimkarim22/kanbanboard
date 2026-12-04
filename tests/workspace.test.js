import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decodeAccount, encodeAccount, assertUnchanged, guestBoard } from '../src/data/format.js'
import { addTask, changeTask, removeTask, moveTask } from '../src/data/tasks.js'
import { guestRepository } from '../src/data/guest.js'
import { WorkspaceSession } from '../src/data/session.js'
import { accountRepository } from '../src/data/account.js'
import { firebaseMode, firebaseSettings } from '../src/data/firebaseSettings.js'

const legacy = {
  tasks: ['Outline', 'Outline'],
  inProgressTasks: ['Draft'],
  completedTasks: ['Archive'],
  username: 'Moss',
  isLight: true,
}

test('legacy strings retain their order, duplicates, column, username and selected dark stylesheet', () => {
  const board = decodeAccount(legacy)
  assert.equal(board.theme, 'night')
  assert.equal(board.username, 'Moss')
  assert.deepEqual(board.tasks.map(t => [t.title, t.status]), [
    ['Outline', 'todo'], ['Outline', 'todo'], ['Draft', 'progress'], ['Archive', 'done'],
  ])
  const ids = board.tasks.map(t => t.id)
  assert.equal(new Set(ids).size, 4)
  assert.deepEqual(decodeAccount(legacy).tasks.map(t => t.id), ids)
  assert.equal(decodeAccount({ isLight: false }).theme, 'day')
})

test('a change upgrades the board while preserving legacy readers and richer task fields', () => {
  const board = decodeAccount(legacy)
  const changed = { ...board, tasks: changeTask(board.tasks, board.tasks[1].id,
    { title: 'Second outline', description: 'Chapter notes', tag: 'Design', priority: 'high' }) }
  const saved = encodeAccount(changed)
  assert.deepEqual(saved.tasks, ['Outline', 'Second outline'])
  assert.deepEqual(saved.inProgressTasks, ['Draft'])
  assert.deepEqual(saved.completedTasks, ['Archive'])
  assert.deepEqual(decodeAccount(saved), changed)
})

test('an existing empty account stays empty and an emptied guest board remains empty', async () => {
  assert.deepEqual(decodeAccount(null).tasks, [])
  const repository = guestRepository(memoryStorage())
  const first = await repository.read()
  assert.deepEqual(['todo', 'progress', 'done'].map(status => first.tasks.filter(t => t.status === status).length), [3, 2, 1])
  await repository.save(first, { ...first, tasks: [] })
  assert.deepEqual((await repository.read()).tasks, [])
})

test('unreadable or future records cannot be replaced by a fresh board', async () => {
  assert.throws(() => decodeAccount({ ...legacy, tasks: [{ unknown: true }] }))
  assert.throws(() => decodeAccount({ ...legacy, enchantedBoard: { version: 1000 } }))
  const changedLegacy = { ...encodeAccount(decodeAccount(legacy)), tasks: ['Older client update'] }
  assert.throws(() => decodeAccount(changedLegacy))
  const storage = memoryStorage('unreadable local data')
  const repo = guestRepository(storage)
  await assert.rejects(() => Promise.resolve().then(() => repo.save(guestBoard(), guestBoard())))
  assert.equal(storage.getItem(), 'unreadable local data')
})

test('duplicate task titles can be created, edited and deleted independently', () => {
  let tasks = addTask([], { title: ' Read ' })
  tasks = addTask(tasks, { title: 'Read', priority: 'high' })
  assert.equal(tasks[0].title, 'Read')
  assert.notEqual(tasks[0].id, tasks[1].id)
  const firstId = tasks[0].id
  tasks = changeTask(tasks, firstId, { description: 'Notes', status: 'done' })
  tasks = removeTask(tasks, firstId)
  assert.equal(tasks.length, 1)
  assert.equal(tasks[0].priority, 'high')
  assert.throws(() => addTask(tasks, { title: ' ' }))
})

test('reordering uses a destination neighbour and supports cross-column moves and appending', () => {
  let tasks = decodeAccount(legacy).tasks
  const [first, second, draft] = tasks
  tasks = moveTask(tasks, second.id, 'todo', first.id)
  assert.deepEqual(tasks.filter(t => t.status === 'todo').map(t => t.id), [second.id, first.id])
  tasks = moveTask(tasks, first.id, 'progress', draft.id)
  assert.deepEqual(tasks.filter(t => t.status === 'progress').map(t => t.title), ['Outline', 'Draft'])
  tasks = moveTask(tasks, first.id, 'progress')
  assert.deepEqual(tasks.filter(t => t.status === 'progress').map(t => t.title), ['Draft', 'Outline'])
  assert.throws(() => moveTask(tasks, second.id, 'todo', draft.id))
})

function memoryStorage(initial = null) {
  let value = initial
  return { getItem: () => value, setItem: (_, next) => { value = next } }
}

function deferred() {
  let resolve
  const promise = new Promise(done => { resolve = done })
  return { promise, resolve }
}

test('stale guest tabs cannot overwrite another tab’s saved changes', async () => {
  const storage = memoryStorage()
  const tabA = guestRepository(storage)
  const tabB = guestRepository(storage)
  const a = await tabA.read()
  const b = await tabB.read()
  await tabA.save(a, { ...a, theme: 'day' })
  await assert.rejects(() => tabB.save(b, { ...b, tasks: [] }), { code: 'board-conflict' })
  assert.equal((await tabB.read()).tasks.length, 6)
  assert.equal((await tabB.read()).theme, 'day')
})

test('opening an account cannot save before its read finishes, and late responses cannot leak into another session', async () => {
  const delayed = deferred()
  const guest = guestRepository(memoryStorage())
  const session = new WorkspaceSession(guest)
  await session.open(null)
  const firstGuestId = session.getSnapshot().tasks[0].id
  let writes = 0
  const opening = session.open({ uid: 'A' }, { read: () => delayed.promise, save: () => { writes++ } })
  assert.deepEqual(session.getSnapshot().tasks, [])
  await assert.rejects(() => session.update(board => ({ ...board, tasks: [] })))
  await session.open(null)
  delayed.resolve(decodeAccount(legacy))
  await opening
  assert.equal(session.getSnapshot().tasks[0].id, firstGuestId)
  assert.equal(session.getSnapshot().user, null)
  assert.equal(writes, 0)
})

test('failed account saves retain the confirmed board and retry the same edit', async () => {
  let available = false
  let stored = decodeAccount(legacy)
  const session = new WorkspaceSession(guestRepository(memoryStorage()))
  await session.open({ uid: 'A' }, {
    read: () => stored,
    save: (expected, next) => {
      if (!available) throw new Error('Network unavailable')
      assertUnchanged(stored, expected)
      stored = next
    },
  })
  await assert.rejects(() => session.update(board => ({ ...board, tasks: removeTask(board.tasks, board.tasks[0].id) })))
  assert.equal(session.getSnapshot().tasks.length, 4)
  assert.ok(session.getSnapshot().error)
  assert.equal(await session.retry(), false)
  available = true
  assert.equal(await session.retry(), true)
  assert.equal(session.getSnapshot().tasks.length, 3)
  assert.equal(stored.tasks.length, 3)
})

test('a conflict reloads the other writer’s board on retry and never reapplies a stale edit', async () => {
  let stored = decodeAccount(legacy)
  const session = new WorkspaceSession(guestRepository(memoryStorage()))
  await session.open({ uid: 'A' }, {
    read: () => stored, save: (expected, next) => { assertUnchanged(stored, expected); stored = next },
  })
  stored = { ...stored, tasks: addTask(stored.tasks, { title: 'Other device' }) }
  await assert.rejects(() => session.update(board => ({ ...board, tasks: [] })))
  assert.equal(await session.retry(), true)
  assert.equal(session.getSnapshot().tasks.length, 5)
  assert.equal(session.getSnapshot().tasks.at(-1).title, 'Other device')
})

test('account reads do not migrate data and a transaction keeps unrelated document fields intact', async () => {
  let document = { ...legacy, portfolio: { custom: true } }
  const repo = accountRepository({
    readDocument: () => document, checkOwner: () => {},
    transact: check => check(document, fields => { document = { ...document, ...fields } }),
  })
  const board = await repo.read()
  assert.equal(document.enchantedBoard, undefined)
  await repo.save(board, { ...board, theme: 'day' }, () => {})
  assert.deepEqual(document.portfolio, { custom: true })
  assert.equal(document.username, 'Moss')
  assert.equal(document.isLight, false)
  assert.deepEqual(document.completedTasks, ['Archive'])
  await assert.rejects(() => repo.save(board, { ...board, tasks: [] }, () => {}), { code: 'board-conflict' })
  assert.deepEqual(document.tasks, ['Outline', 'Outline'])
})

test('a delayed account transaction cannot write after sign-out, and leaves guest data untouched', async () => {
  const wait = deferred()
  let document = legacy
  const repo = accountRepository({
    readDocument: () => document, checkOwner: () => {},
    transact: async check => { await wait.promise; check(document, fields => { document = { ...document, ...fields } }) },
  })
  const session = new WorkspaceSession(guestRepository(memoryStorage()))
  await session.open({ uid: 'A' }, repo)
  const saving = session.update(board => ({ ...board, tasks: [] }))
  await session.open(null)
  wait.resolve()
  await assert.rejects(() => saving)
  assert.deepEqual(document, legacy)
  assert.equal(session.getSnapshot().tasks.length, 6)
  assert.equal(session.getSnapshot().user, null)
})

test('signing in opens a separate account and signing out restores the edited guest board', async () => {
  const guest = guestRepository(memoryStorage())
  const session = new WorkspaceSession(guest)
  await session.open(null)
  await session.update(board => ({ ...board, tasks: addTask(board.tasks, { title: 'Local only' }) }))
  let accountData = null
  const account = accountRepository({
    checkOwner: () => {}, readDocument: () => accountData,
    transact: check => check(accountData, fields => { accountData = { ...accountData, ...fields } }),
  })
  const user = { uid: 'new', displayName: 'Juniper' }
  await session.open(user, account)
  assert.equal(session.getSnapshot().tasks.length, 0)
  await session.update(board => ({ ...board, tasks: addTask(board.tasks, { title: 'Account only' }) }))
  await session.open(null)
  assert.equal(session.getSnapshot().tasks.length, 7)
  assert.equal(session.getSnapshot().tasks.at(-1).title, 'Local only')
  await session.open(user, account)
  assert.equal(session.getSnapshot().username, 'Juniper')
  assert.deepEqual(session.getSnapshot().tasks.map(t => t.title), ['Account only'])
})

test('a failed initial read cannot save defaults, and retry restores the original account board', async () => {
  let online = false
  const session = new WorkspaceSession(guestRepository(memoryStorage()))
  await session.open({ uid: 'A' }, {
    read: () => { if (!online) throw new Error('offline'); return decodeAccount(legacy) },
    save: () => assert.fail('must not save an unloaded workspace'),
  })
  assert.equal(session.getSnapshot().ready, false)
  await assert.rejects(() => session.update(board => ({ ...board, tasks: [] })))
  online = true
  await session.retry()
  assert.equal(session.getSnapshot().username, 'Moss')
  assert.equal(session.getSnapshot().tasks.length, 4)
})

test('discarding a failed change clears the retry draft and keeps the confirmed account board', async () => {
  const session = new WorkspaceSession(guestRepository(memoryStorage()))
  await session.open({ uid: 'A' }, { read: () => decodeAccount(legacy), save: () => { throw new Error('offline') } })
  await assert.rejects(() => session.update(board => ({ ...board, tasks: [] })))
  assert.equal(session.getSnapshot().pending, true)
  session.discardPending()
  await session.retry()
  assert.equal(session.getSnapshot().pending, false)
  assert.equal(session.getSnapshot().error, '')
  assert.equal(session.getSnapshot().tasks.length, 4)
})

test('another mutation cannot silently replace the pending write while the network is down', async () => {
  const session = new WorkspaceSession(guestRepository(memoryStorage()))
  let online = false
  await session.open({ uid: 'A' }, {
    read: () => decodeAccount(legacy),
    save: () => { if (!online) throw new Error('offline') },
  })
  await assert.rejects(() => session.update(board => ({ ...board, theme: 'day' })))
  await assert.rejects(() => session.update(board => ({ ...board, tasks: [] })))
  online = true
  await session.retry()
  assert.equal(session.getSnapshot().theme, 'day')
  assert.equal(session.getSnapshot().tasks.length, 4)
})

test('emulator mode ignores configured account credentials and refuses remote origins', () => {
  const env = { VITE_FIREBASE_EMULATORS: 'true', VITE_PROJECT_ID: 'existing-project', VITE_API_KEY: 'existing-key' }
  const { emulator, config } = firebaseSettings(env, 'localhost')
  assert.equal(emulator, true)
  assert.equal(config.projectId, 'demo-tuh-doo-qa')
  assert.notEqual(config.apiKey, env.VITE_API_KEY)
  assert.throws(() => firebaseSettings(env, 'outside.example'))
})

test('named guest mode takes precedence over configured cloud and emulator settings', () => {
  const env = { MODE: 'guest', VITE_FIREBASE_EMULATORS: 'true', VITE_API_KEY: 'configured-key',
    VITE_PROJECT_ID: 'cloud-project', VITE_AUTH_DOMAIN: 'cloud.example', VITE_APP_ID: 'cloud-app' }
  assert.equal(firebaseMode(env), 'guest')
  assert.throws(() => firebaseSettings(env, 'localhost'))
  assert.equal(firebaseMode({ ...env, MODE: 'emulator', VITE_GUEST_ONLY: 'true' }), 'guest')
})

test('named emulator mode only accepts loopback hosts and always uses the isolated demo project', () => {
  const env = { MODE: 'emulator', VITE_API_KEY: 'configured-key', VITE_PROJECT_ID: 'cloud-project' }
  assert.equal(firebaseMode(env), 'emulator')
  for (const host of ['localhost', '127.0.0.1', '[::1]']) {
    const { config, emulator } = firebaseSettings(env, host)
    assert.equal(emulator, true)
    assert.equal(config.projectId, 'demo-tuh-doo-qa')
    assert.notEqual(config.apiKey, 'configured-key')
  }
  assert.throws(() => firebaseSettings(env, 'localhost.example'))
})

test('normal modes enable accounts only when all required Firebase settings are supplied', () => {
  const env = { MODE: 'development', VITE_API_KEY: 'configured-key', VITE_PROJECT_ID: 'cloud-project',
    VITE_AUTH_DOMAIN: 'cloud.example', VITE_APP_ID: 'cloud-app' }
  assert.equal(firebaseMode(env), 'account')
  assert.equal(firebaseSettings(env, 'cloud.example').config.projectId, 'cloud-project')
  assert.equal(firebaseMode({ ...env, VITE_APP_ID: '' }), 'guest')
})
