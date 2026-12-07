import { useEffect, useState } from 'react'
import { filterTasks } from '../boardFilters.js'
import { centeredSceneOffset, treeRegions } from './boardView.js'
import Dialog from './Dialog.jsx'
import Icon from './Icon.jsx'

// These landmarks also appear on the small jump controls in the masthead.
function ZoneMark({ status }) {
  if (status === 'done') return <Icon name="star" size={21} />
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {status === 'progress'
      ? <path d="M2.5 20h19M4 20v-9h4v9m1.5 0V7h2V5h3V7h2v13m-3.5-15V2.5m5.5 17.5v-7H21v7" />
      : <path d="m2.5 11.5 9.5-8 9.5 8m-16-1v9h5v-5h3v5h5v-9M16.5 6V3.7h2.4v4.4" />}
  </svg>
}

export function ZoneLabel({ status, count }) {
  const { title } = treeRegions.find(region => region.status === status)
  const [shown, total] = String(count).split('/')
  return <div className="zone-label">
    <h2 id={'heading-' + status} data-tree-drop-region={status === 'done' ? undefined : status}>
      <span className="zone-name">{title.toUpperCase()}</span>
      <span className="zone-count">
        {status === 'progress' && 'City · '}{total ? shown + ' of ' + total : shown} {Number(total ?? shown) === 1 ? 'task' : 'tasks'}
      </span>
    </h2>
  </div>
}

function TaskFinder({ tasks, search, priority, onApply, onClose }) {
  const [query, setQuery] = useState(search)
  const [level, setLevel] = useState(priority)
  const count = filterTasks(tasks, query, level).length
  return <Dialog title="Find tasks" onClose={onClose}>
    <form onSubmit={event => { event.preventDefault(); onApply(query.trim(), level) }}>
      <div className="task-fields">
        <label>Search tasks
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Title, notes or label" data-initial-focus />
        </label>
        <label>Priority
          <select value={level} onChange={event => setLevel(event.target.value)}>
            <option value="all">All priorities</option>
            <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
          </select>
        </label>
      </div>
      <div className="finder-footer">
        <span role="status">{count} matching {count === 1 ? 'task' : 'tasks'}</span>
        {(search || priority !== 'all') && <button className="finder-reset" type="button" onClick={() => onApply('', 'all')}>Clear filters</button>}
        <button className="form-submit" type="submit">Show on tree</button>
      </div>
    </form>
  </Dialog>
}

function currentRegion(scene) {
  if (scene.scrollTop < 4) return 'done'
  if (scene.scrollTop + scene.clientHeight >= scene.scrollHeight - 2) return 'todo'
  const at = scene.getBoundingClientRect().top + scene.clientHeight * .43
  return treeRegions.find(({ status }) => {
    const region = document.getElementById('region-' + status)
    return region && region.getBoundingClientRect().bottom > at
  })?.status ?? 'todo'
}

export default function TreeGuide({ scene, tasks, visibleTasks, ready, travelTo, search, priority, onFilter }) {
  const [active, setActive] = useState('done')
  const [finder, setFinder] = useState(false)
  const filtered = Boolean(search || priority !== 'all')

  useEffect(() => {
    if (!ready) return
    const viewport = scene.current
    let frame = 0
    function update() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        setActive(currentRegion(viewport))
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(viewport)
    viewport.querySelectorAll('.tree-zone').forEach(zone => observer.observe(zone))
    viewport.addEventListener('scroll', update, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      viewport.removeEventListener('scroll', update)
    }
  }, [ready, scene])

  function jump(status, focusRegion = false, matchedId = null) {
    const region = document.getElementById('region-' + status)
    if (!region) return
    const match = matchedId && document.getElementById('task-handle-' + matchedId)?.closest('[data-card-id]')
    const focus = match?.querySelector('.ornament-open, .completed-task-open') || region
    if (focusRegion) focus.focus({ preventScroll: true })
    const viewport = scene.current
    const mast = parseFloat(getComputedStyle(viewport).scrollPaddingTop)
    const target = match || (status === 'done' && region.querySelector('[data-star-face]'))
    const destination = target ? centeredSceneOffset(viewport, target)
      : viewport.scrollTop + region.getBoundingClientRect().top - viewport.getBoundingClientRect().top - mast
    travelTo(destination)
  }

  function applyFilter(query, level) {
    onFilter(query, level)
    setFinder(false)
    const matches = filterTasks(tasks, query, level)
    if (matches.length && (query || level !== 'all')) {
      const destination = matches.some(task => task.status === active) ? active : matches[0].status
      const regionMatches = matches.filter(task => task.status === destination)
      const first = regionMatches.find(task => document.getElementById('task-handle-' + task.id)) ?? regionMatches[0]
      requestAnimationFrame(() => jump(destination, true, first.id))
    }
  }

  return <>
    <div className="tree-navigation">
      <nav className="branch-guide" aria-label="Jump to a tree level">
        <ol>
          {treeRegions.map(({ status, title }) => <li key={status}>
            <button type="button" data-tree-jump={status} aria-current={active === status ? 'location' : undefined}
              title={status === 'done' ? 'Go to the star. Hold here while dragging to bring it into view.' : 'Go to ' + title}
              aria-controls={'region-' + status} aria-label={'Go to ' + title}
              onClick={event => jump(status, event.detail === 0)} disabled={!ready}>
              <ZoneMark status={status} />
            </button>
          </li>)}
        </ol>
      </nav>
      <button type="button" className="find-tasks" aria-label="Find tasks" aria-haspopup="dialog"
        title={filtered ? 'Find tasks · filters active' : 'Find tasks'} onClick={() => setFinder(true)} data-filtered={filtered}>
        <Icon name="search" size={19} />
      </button>
    </div>
    {filtered && <p className="sr-only" role="status">{visibleTasks.length} of {tasks.length} tasks match.</p>}
    {finder && <TaskFinder {...{ tasks, search, priority }} onApply={applyFilter} onClose={() => setFinder(false)} />}
  </>
}
