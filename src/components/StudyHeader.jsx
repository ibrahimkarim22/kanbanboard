import Icon from './Icon.jsx'

export default function StudyHeader({ theme, onTheme, onAccount, user, username, disabled, onWake }) {
  return <header className="masthead">
    <div className="masthead-inner">
      <button className="wordmark" onClick={onWake} aria-label="TUH-DOO, wake the tree lights" title="Wake the tree lights">
        <img src="/bauble.svg" width="31" height="35" alt="" /><span>tuh-doo</span>
      </button>
      <nav className="header-actions" aria-label="Workspace settings">
        <button type="button" className="sky-button" title={theme === 'day' ? 'Switch to night' : 'Switch to day'}
          aria-label={theme === 'day' ? 'Switch to night' : 'Switch to day'} disabled={disabled} onClick={() => onTheme(theme === 'day' ? 'night' : 'day')}>
          <Icon name={theme === 'day' ? 'moon' : 'sun'} size={20} />
        </button>
        <button className="sky-button account-button" onClick={onAccount} aria-label={user ? 'Open account' : 'Sign in'} title={user ? 'Open account' : 'Sign in'}>
          <Icon name="user" size={19} /><span>{user ? username || 'Account' : 'Sign in'}</span>
        </button>
      </nav>
    </div>
  </header>
}
