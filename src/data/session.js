import { decodeAccount } from './format.js'

function describeError(error, action) {
  if (error?.code === 'board-conflict') return error.message
  const help = /permission-denied|unauthenticated/.test(error?.code)
    ? 'Check your sign-in and account permissions.'
    : error?.code === 'unavailable' ? 'Check your connection and retry.' : error?.message
  return [action, help].filter(Boolean).join(' ')
}

// Keep the last confirmed board until the active repository acknowledges a write.
export class WorkspaceSession {
  constructor(guest) {
    this.guest = guest
    this.listeners = new Set()
    this.epoch = 0
    this.state = { ...decodeAccount(null), user: null, ready: false, saving: false, error: '', pending: false }
  }

  subscribe = listener => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getSnapshot = () => this.state

  publish(patch) {
    this.state = { ...this.state, ...patch }
    this.listeners.forEach(listener => listener())
  }

  invalidate() {
    this.epoch++
    this.recover = null
  }

  async open(user, repository = this.guest) {
    this.invalidate()
    const epoch = this.epoch
    this.repository = repository
    this.publish({ ...decodeAccount(null), attachments: undefined, user, ready: false, saving: false, error: '', pending: false })
    try {
      const board = await repository.read()
      if (epoch !== this.epoch) return
      this.board = board
      this.publish({ ...board, ready: true })
    } catch (error) {
      if (epoch !== this.epoch) return
      this.recover = () => this.open(user, repository)
      this.publish({ error: describeError(error, 'Could not load your workspace.') })
    }
  }

  async update(transform) {
    if (!this.state.ready || this.state.saving) throw new Error('Wait for the workspace to finish syncing.')
    if (this.state.pending) throw new Error('Return to the board to retry or discard your unsaved change.')
    const expected = this.board
    const next = transform(expected)
    if (this.state.user?.displayName && !next.username) next.username = this.state.user.displayName
    const epoch = this.epoch
    const repository = this.repository
    const checkSession = () => {
      if (this.epoch !== epoch) throw new Error('The active workspace has changed.')
    }

    const persist = async () => {
      checkSession()
      this.recover = null
      this.publish({ saving: true, error: '', pending: true })
      try {
        await repository.save(expected, next, checkSession)
        checkSession()
        this.board = next
        this.publish({ ...next, saving: false, pending: false })
      } catch (error) {
        if (epoch === this.epoch) {
          const conflict = error?.code === 'board-conflict'
          this.recover = conflict ? () => this.open(this.state.user, repository) : persist
          this.publish({
            saving: false, pending: !conflict, ready: !conflict,
            error: describeError(error, 'Your change has not been saved.'),
          })
        }
        throw error
      }
    }
    await persist()
  }

  retry = async () => {
    if (this.state.saving || !this.recover) return false
    const uid = this.state.user?.uid
    try {
      await this.recover()
      return this.state.ready && !this.state.pending && !this.state.error && this.state.user?.uid === uid
    } catch {
      return false
    }
  }

  discardPending = () => {
    if (this.state.saving || !this.state.pending) return
    this.recover = null
    this.publish({ error: '', pending: false })
  }
}
