import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { guestRepository } from './guest.js'
import { WorkspaceSession } from './session.js'
import { addTask, changeTask, removeTask } from './tasks.js'
import { firebaseMode } from './firebaseSettings.js'
import { moveOnTree, withAttachments } from './attachments.js'

const configured = firebaseMode(import.meta.env) !== 'guest'

const authMessages = {
  'auth/invalid-credential': 'The email or password did not match. Please try again.',
  'auth/user-not-found': 'The email or password did not match. Please try again.',
  'auth/wrong-password': 'The email or password did not match. Please try again.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/email-already-in-use': 'An account already uses this email. Try signing in.',
  'auth/weak-password': 'Choose a stronger password with at least six characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a little before trying again.',
  'auth/network-request-failed': 'Check your connection and try again.',
  'auth/operation-not-allowed': 'Email sign-in is unavailable for this workspace.',
}

async function withAuth(action) {
  if (!configured) throw new Error('Account access is unavailable in this local workspace.')
  try {
    return await action(await import('../firebase.js'))
  } catch (error) {
    throw new Error(authMessages[error.code] || error.message, { cause: error })
  }
}

export function useWorkspace() {
  const [session] = useState(() => new WorkspaceSession(guestRepository({
    getItem: key => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
  }, navigator.locks)))
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot)
  const [authAvailable, setAuthAvailable] = useState(configured)

  useEffect(() => {
    let active = true
    let stopAuth
    function authFailed() {
      if (!active) return
      setAuthAvailable(false)
      // Do not expose an account board when its identity cannot be verified.
      void session.open(null).then(() => {
        if (active && !session.getSnapshot().error) session.publish({ error: 'Account access is unavailable. Your guest board is open.' })
      })
    }
    if (configured) {
      import('../firebase.js').then(api => {
        if (active) stopAuth = api.observeAuth(user => {
          if (active) void session.open(user, user ? api.repositoryFor(user) : session.guest)
        }, authFailed)
      }).catch(authFailed)
    } else {
      void session.open(null)
    }

    function guardUnsaved(event) {
      if (session.getSnapshot().pending) {
        event.preventDefault()
        event.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', guardUnsaved)
    return () => {
      active = false
      stopAuth?.()
      session.invalidate()
      window.removeEventListener('beforeunload', guardUnsaved)
    }
  }, [session])

  const actions = useMemo(() => {
    const updateTasks = change => session.update(board => withAttachments(board, change(board.tasks)))
    const checkPending = () => {
      if (session.getSnapshot().pending) throw new Error('Retry your unsaved change before switching workspaces.')
    }
    return {
      createTask: fields => updateTasks(tasks => addTask(tasks, fields)),
      editTask: (id, fields) => updateTasks(tasks => changeTask(tasks, id, fields)),
      deleteTask: id => updateTasks(tasks => removeTask(tasks, id)),
      moveTask: (id, status, beforeId, position, swapId) => session.update(board => moveOnTree(board, id, status, beforeId, position, swapId)),
      setTheme: theme => session.update(board => {
        if (!['day', 'night'].includes(theme)) throw new Error('Choose a daytime or nighttime study.')
        return { ...board, theme }
      }),
      signIn: (email, password) => withAuth(api => { checkPending(); return api.logIn(email, password) }),
      register: (username, email, password) => withAuth(async api => {
        checkPending()
        const user = await api.createAccount(username, email, password)
        if (session.getSnapshot().user?.uid === user.uid) session.publish({ user })
      }),
      signOut: () => withAuth(api => { checkPending(); return api.logOut() }),
      retry: session.retry,
      discardPending: session.discardPending,
    }
  }, [session])

  return { ...snapshot, username: snapshot.username || snapshot.user?.displayName || '',
    authAvailable, canRetry: Boolean(session.recover), ...actions }
}
