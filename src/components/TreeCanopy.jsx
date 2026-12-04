import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BulbGlows, PaperBough, PaperStar } from './TreePaper.jsx'
import { Garland, TrimmingPaint } from './TreeTrimmings.jsx'
import { boughLayers, dressBough } from './boughDrawing.js'
import { layoutStar, starCenterY } from './starLayout.js'
import '../scss/_canopy.scss'

const regions = {
  done: { order: 0, start: .09, end: .335, smallStart: .12, smallEnd: .32, color: 'yellow', label: 'Yellow light' },
  progress: { order: 1, start: .282, end: .426, smallStart: .34, smallEnd: .46, color: 'pink', label: 'Pink light' },
  todo: { order: 2, start: .372, end: .498, smallStart: .39, smallEnd: .51, color: 'blue', label: 'Blue light' },
}

const burstColors = ['#ffd45d', '#ffa4bb', '#adadff', '#a8ecce']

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
  const layers = boughLayers({ width, height, start, end, order: region.order, markerHeight })
  const strands = layers.map((layer, i) => dressBough(layer, i, region, unit))
  const last = strands.at(-1)
  const active = last.front.lights[last.interactive]
  const prefix = 'trimmings-' + status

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
      {layers.map((sheet, index) => <g key={index}>
        <PaperBough {...sheet}/>
        <Garland {...{ sheet, index, prefix, unit }} strand={strands[index]} color={region.color}
          activeIndex={index === layers.length - 1 ? last.interactive : -1}/>
      </g>).reverse()}
    </svg>
    {active && <button className="tree-bauble" type="button" aria-label={region.label} title={region.label} aria-pressed={lit}
      style={{ left: active.x - Math.sin(active.angle * Math.PI / 180) * unit * 18, top: active.y + Math.cos(active.angle * Math.PI / 180) * unit * 18 }}
      onClick={() => setLit(!lit)}/>}
  </div>
})

// Stagger the canes in a few loose handfuls. Only transforms and opacity
// animate, and phones render the first eight pieces.
const candyOffsets = [11, 68, 36, 88, 5, 52, 27, 77, 94, 45, 16, 61, 82, 32, 55, 21]
const emptyList = []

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
      setLayout(layout)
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
  highlighted, lifting, disabled, onEditTask, onActions, menuId, onPointerDown, onPickUp, draggedId }) {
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
          : <p className="star-empty">{lifting ? 'Drop to complete' : totalCompleted ? 'No matching tasks.' : 'Drop an ornament here.'}</p>}
        <p id="star-name-instructions" className="sr-only">Drag to return to a branch. Tap or press Enter to edit. Press Space to pick up. Hold and release, right-click, or press Shift and F10 for actions.</p>
      </div>
      </div>
    </div>
    {hasCelebration && rain > 0 && createPortal(<CandyRain key={rain}/>, crown.current.closest('.study'))}
  </div>
}

function Parcel({ side }) {
  const tall = side === 'left'
  return <svg className={'tree-small-parcel ' + side} viewBox="0 0 120 122" aria-hidden="true" focusable="false">
    <g transform={tall ? 'rotate(-8 62 108)' : 'translate(0 21) scale(1 .82) rotate(7 64 106)'}>
      <path d="M14 51q0-3 4-4l76-6 13 7-3 58q0 4-4 4l-66 5-17-7Z" fill="var(--parcel-side)"/>
      <path d="m31 55 73-6-3 59-68 5Z" fill="var(--parcel-front)"/>
      {tall
        ? <g stroke="var(--parcel-mark)" strokeWidth="4" strokeLinecap="round"><path d="m41 68 4 3m10 8 4 4m20-19 4 3m5 18 4 3m-48 11 4 3m34-2 4 3"/></g>
        : <path d="m34 79 69-17-1 10-68 18Zm0 20 68-16-1 9-67 16Z" fill="var(--parcel-mark)"/>}
      <path d="m10 46 77-7 23 7-79 8Z" fill="var(--parcel-top)"/>
      <path d="m10 46 21 8 79-8v11l-79 8-20-8Z" fill="var(--parcel-side)"/>
      <path d="m31 54 79-8v10l-79 8Z" fill="var(--parcel-front)"/>
      <path d="m44 43 12-1 20 8-3 60-11 1 2-60Z" fill="var(--parcel-band)"/>
      <path d="M53 44C29 43 17 29 23 22c7-8 22 6 30 22-8-22-1-39 8-34 10 6 3 25-8 34Z" fill="none" stroke="var(--parcel-band)" strokeWidth="7" strokeLinejoin="round"/>
      <path d="M52 43q-11 14-24 12l4-7-6-2q13 0 26-5Zm2 0q9 10 20 7l-2 7 7 1q-17 2-25-15Z" fill="var(--parcel-band)"/>
    </g>
  </svg>
}

export function TreeGifts({ onNewTask, disabled }) {
  return <div className="tree-gifts" id="tree-gifts">
    <svg className="tree-foot" viewBox="0 0 540 168" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <ellipse cx="271" cy="150" rx="242" ry="14" fill="var(--tree-ground-shadow)"/>
      <ellipse cx="270" cy="128" rx="55" ry="8" fill="#593c363d"/>
      <path d="M239-13q31 5 62-1l8 141q-31 9-79-1Z" fill="#ad7057"/>
      <path d="M286-9h15l8 136-22 5Z" fill="#905744"/>
      <path d="m251 4-4 70m16-57-2 29m13-26 .4 51" fill="none" stroke="#c58b68" strokeWidth="5" strokeLinecap="round"/>
    </svg>
    <button type="button" className="tree-gift-add" onClick={onNewTask} disabled={disabled} aria-label="Add task">
      <Parcel side="left"/>
      <span className="main-parcel">
        <svg viewBox="0 0 242 150" aria-hidden="true" focusable="false">
        <g transform="rotate(-3 119 104)">
          <path d="m10 62 178-5 42 10-7 66q-.2 4-6 4l-163 6-38-13Z" fill="#ce4456"/>
          <path d="m49 76 177-8-5 64q0 3-4 4l-165 5Z" fill="#f66469"/>
          <path d="m15 83 35 12v9L15 92Zm1 18 35 12v9l-34-12Z" fill="#f4887a"/>
          <path d="m104 89 14-1m28 36 12-.5m31-36 13-1m-90 40 6-.4" fill="none" stroke="#ff8981" strokeWidth="3" strokeLinecap="round"/>
          <path d="m6 58 179-7 50 12L50 74Z" fill="#ff9b84"/>
          <path d="m6 58 44 16 185-11-1 16-185 10L6 73Z" fill="#d74e5c"/>
          <path d="m50 74 185-11-1 14L50 88Z" fill="#ff7875"/>
          <path d="m30 57 19-1 37 16-2 68-17 .5 1-66Z" fill="#ffc648"/>
          <path d="m34 56 7 0 37 16-2 68-4 .1 2-67Z" fill="#ffdd67"/>
          <path d="M66 65C42 60 14 42 23 28c10-16 34 6 43 37-10-29-3-51 9-51 18 0 15 29-9 51Z" fill="none" stroke="#f1aa39" strokeWidth="11" strokeLinejoin="round"/>
          <path d="M65 62C40 56 17 39 25 28c10-13 29 8 40 34-7-26-1-51 11-49 16 2 10 28-11 49Z" fill="none" stroke="#ffce52" strokeWidth="9" strokeLinejoin="round"/>
          <path d="M66 61q-15 17-36 18l7-7-9-1q18-3 32-13Zm2 0q14-14 30-13l-4 6 7 2q-20 0-33 10Z" fill="#ffd75b"/>
        </g>
        </svg>
        <span className="gift-label"><b aria-hidden="true">+</b> Add task</span>
      </span>
      <Parcel side="right"/>
    </button>
  </div>
}
