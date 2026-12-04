import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BulbGlows, PaperBough, PaperStar } from './TreePaper.jsx'
import { Garland, TrimmingPaint } from './TreeTrimmings.jsx'
import TreePresents from './TreePresents.jsx'
import Icon from './Icon.jsx'
import { boughLayers, dressBough } from './boughDrawing.js'
import { layoutStar, starCenterY } from './starLayout.js'
import '../scss/_canopy.scss'

const regions = {
  done: { order: 0, start: .09, end: .247, smallStart: .12, smallEnd: .28, label: 'Completed' },
  progress: { order: 1, above: 'done', start: .282, end: .426, smallStart: .34, smallEnd: .46, label: 'In Progress' },
  todo: { order: 2, above: 'progress', start: .372, end: .498, smallStart: .39, smallEnd: .51, label: 'To Do' },
}

const burstColors = ['#ffd45d', '#ffa4bb', '#adadff', '#a8ecce']

// A larger branch stands farther out from the tier below it. The same light
// from the upper left casts every silhouette, including across region seams.
function shadowOffset(sheet) {
  const depth = Math.min(46, sheet.height * .17, sheet.width * .081)
  return { x: depth * .53, y: depth }
}

export const TreeBoughs = memo(function TreeBoughs({ status }) {
  const container = useRef(null)
  const [size, setSize] = useState({ width: 960, height: 350, markerHeight: 0 })
  const [lit, setLit] = useState(false)
  const { width, height, markerHeight } = size
  const region = regions[status]
  // Leave a slice of the world beside the mobile boughs. Hook and ornament
  // sizes are independent of the foliage, including on a crowded tree.
  const narrow = Math.min(1, Math.max(0, (760 - width) / 265))
  const treeWidth = Math.min(1480, width)
  const start = treeWidth * (region.start + (region.smallStart - region.start) * narrow)
  const end = treeWidth * (region.end + (region.smallEnd - region.end) * narrow)
  const unit = Math.min(1.42, Math.max(.78, width / 890))
  const layers = useMemo(() => boughLayers({ width, height, start, end, order: region.order, markerHeight }),
    [width, height, start, end, region, markerHeight])
  const strands = useMemo(() => layers.map((layer, i) => dressBough(layer, i, region, unit)), [layers, region, unit])
  const last = strands.at(-1)
  const active = last.interactiveCenter
  const prefix = 'trimmings-' + status
  const lastShadow = shadowOffset(layers.at(-1))
  const faceId = index => `foliage-${status}-${index}`
  const lightLabel = active && `${region.label} ${last.lights[last.interactive].color} light`

  useLayoutEffect(() => {
    const node = container.current
    function measure() {
      const width = node.clientWidth
      const height = node.clientHeight
      const markerHeight = Math.max(0, -node.offsetTop)
      if (width && height) setSize(old => old.width === width && old.height === height && old.markerHeight === markerHeight
        ? old : { width, height, markerHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return <div className="tree-boughs" ref={container} data-lit={lit}>
    <svg className="tree-bough-ink" style={{ zIndex: -1 - region.order }} viewBox={'0 0 ' + width + ' ' + height}
      preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <TrimmingPaint prefix={prefix}/>
      {/* The next region starts at this drawing's bottom. Share the last
          branch in its coordinates so the shadow continues across the join. */}
      <defs><g id={`foliage-${status}-overhang`} transform={`translate(${lastShadow.x} ${lastShadow.y - height})`}>
        <use href={'#' + faceId(layers.length - 1)}/>
      </g></defs>
      {layers.map((sheet, index) => {
        const clipId = `${prefix}-cut-${index}`
        const overhang = index ? faceId(index - 1) : region.above && `foliage-${region.above}-overhang`
        return <g className="tree-tier" key={index}>
          <PaperBough sheet={sheet} faceId={faceId(index)} clipId={clipId} overhang={overhang}
            shadow={index ? shadowOffset(layers[index - 1]) : undefined}/>
          <Garland {...{ index, prefix, unit, clipId }} strand={strands[index]}
            activeIndex={index === layers.length - 1 ? last.interactive : -1}/>
        </g>
      }).reverse()}
    </svg>
    {active && <button className="tree-bauble" type="button" aria-label={lightLabel} title={lightLabel} aria-pressed={lit}
      style={{ left: active.x, top: active.y }}
      onClick={() => setLit(!lit)}/>}
  </div>
})

// Stagger the canes in a few loose handfuls. Only transforms and opacity
// animate, and phones render the first eight pieces.
const candyOffsets = [11, 68, 36, 88, 5, 52, 27, 77, 94, 45, 16, 61, 82, 32, 55, 21]
const emptyList = []
const starTipKey = 'tuh-doo:star-tip-dismissed'

function StarTip({ topper }) {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(starTipKey) === '1' } catch { return false }
  })
  function dismiss() {
    setDismissed(true)
    try { localStorage.setItem(starTipKey, '1') } catch { /* Keep it closed for this visit. */ }
    topper.current?.focus({ preventScroll: true })
  }
  if (dismissed) return null
  return <aside className="star-tip" aria-label="Star tip">
    <p>Drop an ornament on the star to complete its task.</p>
    <button type="button" aria-label="Dismiss star tip" onClick={dismiss}
      onKeyDown={event => { if (event.key === 'Escape') dismiss() }}>
      <Icon name="close" size={18}/>
    </button>
  </aside>
}

function CandyRain() {
  return <div className="candy-cane-rain" aria-hidden="true">
    {candyOffsets.map((left, i) => <i key={left} style={{
      left: left + '%', '--wait': (i * 137 % 810) + 'ms', '--fall': (1620 + i * 71 % 480) + 'ms',
      '--drift': (i % 2 ? 31 : -36) + 'px', '--spin': (i % 2 ? 102 : -117) + 'deg',
      '--tilt': (i * 29 % 68 - 35) + 'deg', '--size': (20 + i * 7 % 14) + 'px',
    }}/>)}
  </div>
}

function useStarLayout(shell, names, tasks) {
  const [layout, setLayout] = useState(() => layoutStar([], 0))
  const last = useRef(null)
  useLayoutEffect(() => {
    const frame = shell.current
    const buttons = [...(names.current?.querySelectorAll('.completed-task-open') ?? [])].reverse()
    function measure() {
      const width = frame.clientWidth
      if (!width) return
      // The DOM supplies the real wrapped sizes, including fallback fonts, zoom,
      // very long words, and emoji. Older completions keep their first choice.
      const labels = buttons.map(button => ({
        id: button.parentElement.dataset.cardId, w: button.offsetWidth, h: button.offsetHeight,
      }))
      const previous = last.current
      if (previous?.width === width && previous.labels.length === labels.length && labels.every((item, i) => {
        const old = previous.labels[i]
        return item.id === old.id && item.w === old.w && item.h === old.h
      })) return
      const layout = layoutStar(labels, width - 20, width === previous?.width ? previous.layout : undefined)
      // Mount the measured crown before the board records its scroll anchor.
      // For a restored, very tall star the empty placeholder is several screens
      // shorter. Treating this initial measurement as growth can skip a name
      // that the user has just scrolled into view.
      if (!previous) {
        frame.style.height = layout.height + 'px'
        frame.style.marginBottom = (-.22 * layout.height) + 'px'
      }
      last.current = { width, labels, layout }
      const sky = frame.parentElement.getBoundingClientRect()
      const moon = frame.closest('.tree-zone').querySelector('.sky-moon')?.getBoundingClientRect()
      // On phones the heading often puts the moon entirely above the note.
      const skyEdge = moon && moon.bottom > sky.top ? Math.min(sky.right, moon.left - 12) : sky.right
      setLayout({ ...layout, tipRoom: skyEdge - (sky.left + sky.width / 2 + layout.width / 2) })
    }
    measure()
    const observer = new ResizeObserver(entries => {
      if (entries.some(entry => entry.target !== frame) || frame.clientWidth !== last.current?.width) measure()
    })
    observer.observe(frame)
    buttons.forEach(button => observer.observe(button))
    return () => observer.disconnect()
  }, [shell, names, tasks])
  return layout
}

function StarArtwork({ width, height }) {
  const armY = height * .334
  const rays = [[.42 * width, 8, -28], [.57 * width, 3, 19], [.72 * width, armY * .5, 39],
    [width - 11, armY * .76, 65], [width - 7, height * .77, 119],
    [.90 * width, height - 3, 148], [.08 * width, height - 3, -147],
    [8, height * .73, -98], [12, armY * .82, -66]]
  return <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
    <defs><BulbGlows/></defs>
    <g className="tree-starburst" strokeWidth="3.5" strokeLinecap="round">
      {rays.map(([x, y, angle], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${angle})`}
        d={i % 3 ? 'M0 0v-7' : 'M0 0v-5m0-5v-1'} stroke={burstColors[i % burstColors.length]}/>)}
    </g>
    <g className="star-paper"><PaperStar width={width} height={height}/></g>
  </svg>
}

export default function TreeCanopy({ wake, celebrating = emptyList, completedTasks = emptyList, totalCompleted = 0,
  highlighted, disabled, onEditTask, onActions, menuId, onPointerDown, onPickUp, draggedId }) {
  const [bright, setBright] = useState(false)
  const [awake, setAwake] = useState(false)
  const [rain, setRain] = useState(0)
  const crown = useRef(null)
  const shell = useRef(null)
  const plane = useRef(null)
  const gold = useRef(null)
  const names = useRef(null)
  const sequence = useRef(0)
  const hasCelebration = celebrating.length > 0
  const layout = useStarLayout(shell, names, completedTasks)
  const previous = useRef(null)
  useLayoutEffect(() => {
    if (layout.positions.size !== completedTasks.length) return
    const next = layout.width
    const last = previous.current
    const viewport = shell.current.clientWidth
    previous.current = { width: next, viewport }
    if (!last || last.width === next || last.viewport !== viewport || !crown.current.closest('[data-ambient="on"]') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const motion = { duration: 280, easing: 'cubic-bezier(.2,.7,.3,1)' }
    const beforeHeight = layout.height * last.width / next
    const growing = next > last.width
    const target = growing ? plane.current : gold.current
    const animations = [
      shell.current.animate([
        { height: beforeHeight + 'px', marginBottom: (-.22 * beforeHeight) + 'px' },
        { height: layout.height + 'px', marginBottom: (-.22 * layout.height) + 'px' },
      ], motion),
      target.animate([{ transform: 'scale(' + last.width / next + ')' }, { transform: 'scale(1)' }], motion),
    ]
    // During shrink, follow the painted center vertically without enlarging
    // the letters beyond either screen edge. Their boxes always fit the gold.
    if (!growing && names.current) {
      const offset = (beforeHeight - layout.height) * starCenterY
      animations.push(names.current.animate([{ transform: 'translateY(' + offset + 'px)' }, { transform: 'none' }], motion))
    }
    return () => animations.forEach(animation => animation.cancel())
  }, [layout, completedTasks.length])
  useEffect(() => {
    if (!celebrating.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || crown.current.closest('[data-ambient="off"]')) return
    setRain(++sequence.current)
    const timer = setTimeout(() => setRain(0), 2950)
    return () => clearTimeout(timer)
  }, [celebrating])
  useEffect(() => {
    if (!wake) return
    setAwake(true)
    const timer = setTimeout(() => setAwake(false), 1500)
    return () => clearTimeout(timer)
  }, [wake])
  return <div className="tree-canopy-crown" ref={crown}
    data-celebrating={hasCelebration} data-awake={awake}>
    <div className="star-foliage"><TreeBoughs status="done" /></div>
    <div className="star-display" style={{ '--star-half': layout.width / 2 + 'px', '--tip-room': (layout.tipRoom ?? 0) + 'px' }}
      data-tip-above={layout.tipRoom < 180 || undefined}>
    <StarTip topper={gold}/>
    <div className="star-shell" ref={shell} style={{ height: layout.height, marginBottom: -.22 * layout.height }}>
      <div className="star-plane" ref={plane} style={{ width: layout.width, height: layout.height }}>
      <button type="button" className="tree-topper" ref={gold} data-tree-star="" data-star-drop="" data-hover={highlighted || undefined}
        title="Star topper" aria-label="Star topper" aria-describedby="star-action" aria-pressed={bright} onClick={() => setBright(!bright)}>
        <StarArtwork width={layout.width} height={layout.height}/>
      </button>
      <p id="star-action" className="sr-only">Drop a task on the star to complete it.</p>
      <div className="star-inscription">
        {completedTasks.length > 0
          ? <ul className="star-collection" ref={names} aria-label="Completed tasks">
            {completedTasks.map(task => {
              const box = layout.positions.get(task.id)
              return <li className="completed-task" data-card-id={task.id} data-dragging={task.id === draggedId || undefined}
                key={task.id} style={{ left: layout.width / 2 + (box?.x ?? 0), top: layout.height * starCenterY + (box?.y ?? 0) }}>
              <button className="completed-task-open" data-short-name={task.title.length <= 32 || undefined}
                id={'task-handle-' + task.id} type="button" disabled={disabled}
                onPointerDown={event => onPointerDown(event, task)} onClick={() => onEditTask(task)}
                onContextMenu={event => {
                  event.preventDefault()
                  if (event.nativeEvent.pointerType !== 'touch') onActions(task.id, event.currentTarget)
                }}
                onKeyDown={event => {
                  if (event.key === ' ') {
                    event.preventDefault()
                    event.stopPropagation()
                    if (!event.repeat) onPickUp(task, event.currentTarget)
                  } else if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
                    event.preventDefault()
                    onActions(task.id, event.currentTarget)
                  }
                }}
                aria-describedby="star-name-instructions" aria-controls={menuId === task.id ? 'task-actions' : undefined}
                title={task.title} aria-label={'Edit ' + task.title}>
                <span>{task.title}</span>
              </button>
            </li>})}
          </ul>
          : totalCompleted > 0 && <p className="star-empty">No matching tasks.</p>}
        <p id="star-name-instructions" className="sr-only">Drag to return to a branch. Tap or press Enter to edit. Press Space to pick up. Hold and release, right-click, or press Shift and F10 for actions.</p>
      </div>
      </div>
    </div>
    </div>
    {hasCelebration && rain > 0 && createPortal(<CandyRain key={rain}/>, crown.current.closest('.study'))}
  </div>
}

export function TreeGifts({ onNewTask, disabled }) {
  const trunkEdge = `M240-14 C242 13 238 39 239 59 Q241 86 237 107 Q235 119 230 126
    Q235 130 246 126 Q252 134 264 130 L275 127 Q281 132 293 128 Q302 131 309 126
    Q302 115 301 101 C297 81 301 65 300 46 Q297 16 301-14`
  const bark = trunkEdge + 'Z'
  const trunkFrame = { className: 'trunk-frame', x: 'max(1.5%, calc(50% - 283px))', y: -32,
    width: 'min(97%, 566px)', height: 'calc(100% + 32px)', viewBox: '0 0 540 168',
    preserveAspectRatio: 'none', overflow: 'visible' }
  return <div className="tree-gifts" id="tree-gifts">
    <svg className="tree-foot" aria-hidden="true" focusable="false">
      <defs>
        <mask id="tree-bark-shade" maskUnits="userSpaceOnUse" x="0" y="-100%" width="100%" height="200%">
          <use href="#foliage-todo-overhang" fill="white"/>
        </mask>
      </defs>
      <svg {...trunkFrame}>
        <ellipse cx="271" cy="150" rx="242" ry="14" fill="var(--tree-ground-shadow)"/>
        <ellipse cx="270" cy="128" rx="55" ry="8" fill="#593c363d"/>
        <defs><clipPath id="tree-bark-edge"><path d={bark}/></clipPath></defs>
        <path d={bark} fill="#aa6946"/>
        <g clipPath="url(#tree-bark-edge)">
          <path d="M236-16h22c1 19-5 33-9 48-7 23 3 34-1 54-3 17-6 30-18 44Z" fill="#c78a59"/>
          <path d="M284-16c-5 21 2 35 3 52 2 23-9 33-9 52 0 18 4 26-4 43h42V-16Z" fill="#825035"/>
          <path d="M263 2c5 14-1 23-6 32-5 10-4 16 2 23 7 8 7 16 4 26 6-11 7-21-1-30-6-7-7-11-2-21 6-11 9-20 3-30Z
            M261 34c-4 7-4 11 1 16 2-4 6-7 4-11-1-3-3-4-5-5Z" fill="#78472f"/>
          <path d="M262 38q-3 5 0 8 4-5 0-8Z" fill="#bc8255"/>
          <path d="M290 16c4 18 5 30 0 48l-3 12 7-9c-7 13-8 24-6 38-6-16-4-29 0-42 6-20 6-28 2-47Z
            M251 83c1 17-2 29-8 43 9-12 12-28 8-43Z
            M282 111q2 15 10 19l5-1q-10-5-15-18Z" fill="#70432f"/>
        </g>
        <path d={trunkEdge} className="fir-outline"/>
      </svg>
      <g mask="url(#tree-bark-shade)">
        <svg {...trunkFrame}>
          <path d={bark} fill="#503628" opacity=".67"/>
        </svg>
      </g>
    </svg>
    <TreePresents onNewTask={onNewTask} disabled={disabled}/>
  </div>
}
