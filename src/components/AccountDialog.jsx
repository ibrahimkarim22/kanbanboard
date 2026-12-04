import { useState } from 'react'
import Dialog from './Dialog.jsx'
import Icon from './Icon.jsx'

export default function AccountDialog({ workspace, onClose }) {
  const { user, username, authAvailable, signIn, register, signOut, saving } = workspace
  const [mode, setMode] = useState('signin')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const registering = mode === 'register'

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const values = new FormData(event.currentTarget)
    setError('')
    setBusy(true)
    try {
      if (user) await signOut()
      else if (registering) {
        const name = values.get('username').trim()
          if (!name) throw new Error('Enter a name for your account.')
        await register(name, values.get('email').trim(), values.get('password'))
      } else await signIn(values.get('email').trim(), values.get('password'))
      onClose()
    } catch (reason) {
      setError(reason.message || 'Account access failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog title={user ? 'Your account' : registering ? 'Create an account' : 'Sign in'} onClose={busy ? undefined : onClose}>
      <form className="account-form" onSubmit={submit}>
        {user ? <>
          <div className="account-identity"><Icon name="user" size={26} /><div><strong>{username || 'Your account'}</strong><span>{user.email}</span></div></div>
          <p>Signing out will return you to the guest tree on this device.</p>
        </> : <>
          <p>Your account has its own tree. Your guest tasks stay on this device and return when you sign out.</p>
          {registering && <label>Username<input name="username" autoComplete="nickname" required maxLength={80} /></label>}
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input key={mode} type="password" name="password" autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 6 : undefined} required /></label>
          {!authAvailable && <p className="form-notice">Account access is unavailable in this local guest workspace.</p>}
        </>}
        {error && <p className="form-notice" role="alert">{error}</p>}
        <button className="form-submit" disabled={busy || saving || !authAvailable}>{busy ? 'Please wait…' : user ? 'Sign out' : registering ? 'Create account' : 'Sign in'}</button>
        {!user && <button className="text-button" type="button" disabled={busy} onClick={() => { setMode(registering ? 'signin' : 'register'); setError('') }}>
          {registering ? 'Already have an account? Sign in' : 'Create an account'}
        </button>}
      </form>
    </Dialog>
  )
}
