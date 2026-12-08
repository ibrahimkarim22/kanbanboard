import { useEffect, useMemo, useRef, useState } from 'react'
import { useWorkspace } from './data/useWorkspace.js'
import { filterTasks } from './boardFilters.js'
import AccountDialog from './components/AccountDialog.jsx'
import TreeGuide from './components/TreeGuide.jsx'
import Icon from './components/Icon.jsx'
import StudyHeader from './components/StudyHeader.jsx'
import TaskBoard from './components/TaskBoard.jsx'
import TaskEditor from './components/TaskEditor.jsx'
import useBulbFade from './components/useBulbFade.js'
import useTreeTravel from './components/useTreeTravel.js'
import './scss/app.scss'

function readAmbience() {
  try { return window.localStorage.getItem('tuh-doo:ambience') !== 'off' } catch { return true }
}

function BoardWorkspace({ workspace, ambient, setAmbient, wake }) {
  const { tasks, ready, saving, user, error, pending } = workspace
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('all')
  const [editor, setEditor] = useState(null)
  const scene = useRef(null)
  useBulbFade(scene, ambient && (ready || tasks.length > 0))
  const travelTo = useTreeTravel(scene, ready || tasks.length > 0, ambient)
  const complete = tasks.filter(task => task.status === 'done').length
  const visibleTasks = useMemo(() => filterTasks(tasks, search, priority), [tasks, search, priority])
  const locked = !ready || saving || pending
  const newTask = status => setEditor({ status })

  return <>
    <main ref={scene} className="workspace scene-scroll" id="workspace" aria-label="Task tree" tabIndex={-1}>
      <h1 className="sr-only" id="board-title" tabIndex={-1}>Your task tree</h1>
      <TreeGuide {...{ scene, tasks, visibleTasks, ready, travelTo, search, priority }}
        onFilter={(query, level) => { setSearch(query); setPriority(level) }} />
      <span className="sr-only" role="status">{saving ? 'Saving…' : pending ? 'Unsaved change' : !ready ? 'Waiting to load' : user ? 'Synced to your account' : 'Saved on this device'}</span>
      <section className="tree-work-area" aria-labelledby="board-title">
        {error && <div className="save-alert" role="alert">
          <span>{error}</span>
          {workspace.canRetry && <button disabled={saving} onClick={workspace.retry}>Retry</button>}
          {pending && !saving && <button onClick={workspace.discardPending}>Discard unsaved change</button>}
        </div>}
        {ready || tasks.length > 0
          ? <TaskBoard tasks={tasks} visibleTasks={visibleTasks} recovery={workspace} onNewTask={newTask} wake={wake} ambient={ambient}
              onEditTask={task => setEditor({ task })} onMoveTask={workspace.moveTask}
              onDeleteTask={workspace.deleteTask} disabled={locked}>
              <div className="floor-details">
                <span className="floor-count">{complete} of {tasks.length} complete</span>
                <small className="floor-credit">© {new Date().getFullYear()} Ibrahim Karim</small>
                <button type="button" className="ambient-switch" role="switch" aria-checked={ambient} onClick={() => setAmbient(!ambient)}>
                  <Icon name="sparkle" size={15} />Ambient effects<span className="toggle-track" aria-hidden="true"><i /></span>
                </button>
              </div>
            </TaskBoard>
          : <div className="board-loading" role="status"><p>{error ? 'Your workspace is waiting for a successful load.' : 'Opening your tree…'}</p></div>}
      </section>
    </main>
    {editor && <TaskEditor recovery={workspace} currentTask={editor.task ? tasks.find(task => task.id === editor.task.id) : null} task={editor.task} status={editor.status} onClose={() => setEditor(null)}
      onSave={fields => editor.task ? workspace.editTask(editor.task.id, fields) : workspace.createTask(fields)} />}
  </>
}

export default function App() {
  const workspace = useWorkspace()
  const study = useRef(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [ambient, updateAmbient] = useState(readAmbience)
  const [wake, setWake] = useState(0)
  const { theme, ready, saving, pending, user, username } = workspace

  useEffect(() => {
    const node = study.current
    const suspend = () => node.setAttribute('data-page-hidden', '')
    const sync = () => node.toggleAttribute('data-page-hidden', document.hidden)
    sync()
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pagehide', suspend)
    window.addEventListener('pageshow', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pagehide', suspend)
      window.removeEventListener('pageshow', sync)
      node.removeAttribute('data-page-hidden')
    }
  }, [])

  useEffect(() => {
    document.documentElement.style.colorScheme = theme === 'day' ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'day' ? '#d0eef7' : '#182a4b')
  }, [theme])

  function setAmbient(value) {
    updateAmbient(value)
    try { window.localStorage.setItem('tuh-doo:ambience', value ? 'on' : 'off') } catch { /* Preference still applies for this visit. */ }
  }

  return <div ref={study} className="study" data-theme={theme} data-ambient={ambient ? 'on' : 'off'}>
    <a className="skip-link" href="#board-title">Skip to task tree</a>
    <StudyHeader {...{ theme, user, username }} disabled={!ready || saving || pending}
      onTheme={value => { if (value !== theme) workspace.setTheme(value).catch(() => {}) }}
      onAccount={() => setAccountOpen(true)} onWake={() => setWake(n => n + 1)} />
    <BoardWorkspace key={user?.uid ?? 'guest'} workspace={workspace} ambient={ambient} setAmbient={setAmbient} wake={wake} />
    {accountOpen && <AccountDialog workspace={workspace} onClose={() => setAccountOpen(false)} />}
  </div>
}
