import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FirPaint, PaperBough, PaperStar } from './TreePaper.jsx'
import { Garland, TrimmingPaint } from './TreeTrimmings.jsx'
import TreePresents from './TreePresents.jsx'
import Icon from './Icon.jsx'
import { boughLayers, dressBough } from './boughDrawing.js'
import { crownSnow } from './crownSnow.js'
import { citySnow } from './citySnow.js'
import { sideBoughSnow } from './sideBoughSnow.js'
import { layoutStar, starCenterY } from './starLayout.js'
import useSceneryVisibility from './useSceneryVisibility.js'
import '../scss/_canopy.scss'

const regions = {
  done: { order: 0, start: .045, end: .247, smallStart: .09, smallEnd: .28, label: 'Completed', snow: crownSnow },
  progress: { order: 1, above: 'done', start: .282, end: .426, smallStart: .34, smallEnd: .46, label: 'In Progress', snow: citySnow },
  todo: { order: 2, above: 'progress', start: .372, end: .498, smallStart: .39, smallEnd: .51, label: 'To Do' },
}

// On phones paint beyond the viewport, including the first snowy tier.
// Keep one increasing reach through the crown, city and room so the tree
// remains continuous. The star, ornament field and glass sizes stay separate.
const phoneRegions = {
  done: { ...regions.done, smallStart: .55, smallEnd: .57 },
  progress: { ...regions.progress, smallEnd: .59 },
  todo: { ...regions.todo, smallEnd: .61 },
}

const burstColors = ['#ffd45d', '#ffa4bb', '#adadff', '#a8ecce']

// A larger branch stands farther out from the tier below it. The same light
// from the upper left casts every silhouette, including across region seams.
function shadowOffset(sheet) {
  const depth = Math.min(46, sheet.height * .17, sheet.width * .081)
  return { x: depth * .53, y: depth }
}

// The luminance of the painted bough controls how much light it returns.
// Its face catches colour, its shaded underside catches less, and the space
// beyond the contour reflects none.
function BranchLight({ lamps, face }) {
  return <use className="tree-needle-spill" href={'#' + lamps} mask={`url(#${face}-light-mask)`}/>
}

export const TreeBoughs = memo(function TreeBoughs({ status }) {
  const container = useRef(null)
  const [size, setSize] = useState({ width: 960, height: 350, markerHeight: 0, artZoom: 1 })
  const [lit, setLit] = useState(false)
  const { width, height, markerHeight, artZoom } = size
  const mobileCrop = artZoom > 1
  const activeRegions = mobileCrop ? phoneRegions : regions
  const region = activeRegions[status]
  // On phones, widen only the painted foliage. Keep the SVG viewport and
  // measured ornament field unchanged so drag coordinates remain local.
  const narrow = Math.min(1, Math.max(0, (760 - width) / 265))
  const treeWidth = Math.min(1480, width * artZoom)
  const above = mobileCrop && region.above ? activeRegions[region.above] : null
  // The next section begins at the previous section's full branch reach.
  const start = treeWidth * (above
    ? above.end + (above.smallEnd - above.end) * narrow
    : region.start + (region.smallStart - region.start) * narrow)
  const end = treeWidth * (region.end + (region.smallEnd - region.end) * narrow)
  const unit = Math.min(1.42, Math.max(.78, width / 890))
  const layers = useMemo(() => boughLayers({ width, height, start, end, order: region.order, markerHeight, mobileCrop }),
    [width, height, start, end, region, markerHeight, mobileCrop])
  const strands = useMemo(() => layers.map((layer, i) => dressBough(layer, i, region, unit)), [layers, region, unit])
  useSceneryVisibility(container, '[data-light-string]', strands.length)
  let last = strands.at(-1)
  // A cropped outer branch must not carry its interactive light off-screen.
  if (artZoom > 1 && last.interactiveCenter &&
      (last.interactiveCenter.x < 26 || last.interactiveCenter.x > width - 26)) {
    const visible = last.lights.map((lamp, index) => {
      const reach = (lamp.drop + 13) * last.bulbScale
      const radians = lamp.angle * Math.PI / 180
      return { index, center: { x: lamp.x - reach * Math.sin(radians), y: lamp.y + reach * Math.cos(radians) } }
    }).filter(({ index, center }) => !last.lights[index].steady && center.x >= 26 && center.x <= width - 26)
      .sort((a, b) => Math.abs(a.center.x - last.interactiveCenter.x) - Math.abs(b.center.x - last.interactiveCenter.x))[0]
    if (visible) last = { ...last, interactive: visible.index, interactiveCenter: visible.center }
  }
  const active = last.interactiveCenter
  const prefix = 'trimmings-' + status
  const bottomTier = layers.at(-1)
  const lastShadow = shadowOffset(bottomTier)
  const faceId = index => `foliage-${status}-${index}`
  const lightLabel = active && `${region.label} ${last.lights[last.interactive].color} light`

  useLayoutEffect(() => {
    const node = container.current
    function measure() {
      const width = node.clientWidth
      const height = node.clientHeight
      const markerHeight = Math.max(0, -node.offsetTop)
      const artZoom = Number.parseFloat(getComputedStyle(node).getPropertyValue('--tree-art-zoom')) || 1
      if (width && height) setSize(old => old.width === width && old.height === height && old.markerHeight === markerHeight && old.artZoom === artZoom
        ? old : { width, height, markerHeight, artZoom })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return <div className="tree-boughs" ref={container} data-lit={lit}>
    <svg className="tree-bough-ink" style={{ zIndex: -1 - region.order }} viewBox={'0 0 ' + width + ' ' + height}
      preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <FirPaint id={prefix}/>
      <TrimmingPaint prefix={prefix}/>
      {/* The next region starts at this drawing's bottom. Share the last
          branch in its coordinates so the shadow continues across the join. */}
      <defs><g id={`foliage-${status}-overhang`} transform={`translate(${lastShadow.x} ${lastShadow.y - height})`}>
        <use href={'#' + faceId(layers.length - 1)}/>
      </g></defs>
      {status === 'todo' && <defs>
        {/* The light field is sampled in the ornament field's coordinates.
            A nearer branch blocks the light from a string tucked behind it.
            Black adds no light when the field is screen-blended. */}
        <g id="room-garland-light" transform={`translate(0 ${-markerHeight})`}>
          {layers.map((_, index) => <g key={index}>
            <use href={'#' + faceId(index)} fill="black"/>
            <BranchLight lamps={`${prefix}-lamps-${index}`} face={faceId(index)}/>
            <use href={`#${prefix}-lamps-${index}`}/>
          </g>).reverse()}
        </g>
      </defs>}
      {layers.map((sheet, index) => {
        const clipId = `${prefix}-cut-${index}`
        const overhang = index ? faceId(index - 1) : region.above && `foliage-${region.above}-overhang`
        return <g className="tree-tier" key={index}>
          <PaperBough sheet={sheet} paintId={prefix} lightFromLeft={status === 'todo'}
            faceId={faceId(index)} clipId={clipId} overhang={overhang}
            snow={region.snow?.[index]}
            sideSnow={sideBoughSnow[status]?.[index]}
            snowFloor={status === 'progress' && sheet === bottomTier ? height - sheet.y : undefined}
            shadow={index ? shadowOffset(layers[index - 1]) : undefined}/>
          <defs><mask id={faceId(index) + '-light-mask'} maskUnits="userSpaceOnUse"
            x={sheet.x} y={sheet.y} width={sheet.width} height={sheet.height}>
            <use href={'#' + faceId(index) + '-paint'}/>
          </mask></defs>
          {status !== 'todo' && <BranchLight lamps={`${prefix}-lamps-${index}`} face={faceId(index)}/>}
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
      const moon = frame.closest('.outdoor-zones').querySelector('.sky-moon')?.getBoundingClientRect()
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
      data-tip-below={layout.tipRoom < 180 || undefined}>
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

const trunkContour = `M15 -2 C14 25 12 47 15 74 C18 96 16 113 12 128
  C8 143 8 161 6 175 Q5 181 3 186 Q3 189 9 189 Q22 188 34 183
  Q38 182 36 187 L33 190 Q35 192 43 191 Q54 186 62 187
  Q76 192 89 189 Q105 185 115 188 Q133 192 151 189 Q158 188 155 185
  C153 179 152 171 152 162 C152 148 151 139 145 129
  C136 116 133 103 133 85 C133 61 135 32 135 -2Z`

function TreeTrunk() {
  // The drawing spans 36% of the boughs. The ink inside it follows the
  // marked silhouette: about 27% at the neck, opening to 34% at the roots.
  const frame = { x: '32%', width: '36%', height: '100%',
    viewBox: '0 0 160 188', preserveAspectRatio: 'none', overflow: 'visible' }
  return <svg className="tree-foot" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="fir-root-shadow" cx=".32" cy=".48" r=".67">
        <stop stopColor="#291a20" stopOpacity=".7"/>
        <stop offset=".58" stopColor="#342027" stopOpacity=".43"/>
        <stop offset="1" stopColor="#342027" stopOpacity="0"/>
      </radialGradient>
      <mask id="fir-needle-shadow" maskUnits="userSpaceOnUse" x="0" y="-100%" width="100%" height="200%">
        <use href="#foliage-todo-overhang" y="86" fill="white"/>
      </mask>
    </defs>
    <svg {...frame}>
      <ellipse className="tree-trunk-shadow" cx="94" cy="189" rx="95" ry="5.5"
        transform="rotate(1 68 188)" fill="url(#fir-root-shadow)"/>
      <path d="M3 187q21-4 48-3l62 1q29 0 44 3-8 4-35 4l-69 1q-37-1-50-4Z"
        fill="#332022" opacity=".63"/>
      <path className="tree-trunk-face" id="fir-wood-face" d={trunkContour} fill="#9b6649"/>
      <defs><clipPath id="fir-wood-edge"><use href="#fir-wood-face"/></clipPath></defs>
      <g clipPath="url(#fir-wood-edge)">
        {/* The broad ridges open into the same toes as the outer contour. */}
        <path fill="#c08a56" d="M0 -2H40C43 29 36 55 37 74L39 95 34 87
          C35 114 31 124 26 137L27 131C24 156 18 173 8 187L0 189Z"/>
        <path fill="#7c503b" d="M51 -2C55 33 47 51 48 76L51 90 47 85
          C44 104 46 120 42 135C47 124 47 115 49 108L51 116
          C49 94 55 83 52 67C49 47 58 20 56 -2Z"/>
        <path fill="#81533b" d="M70 57C71 78 66 90 60 100C54 110 54 122 59 132
          C63 140 59 152 53 165C64 151 66 139 62 129C58 120 59 110 64 101
          L62 110C69 94 74 77 70 57Z"/>
        <path fill="#704a39" d="M100 -2C94 28 104 46 101 69C99 85 94 97 96 116
          L99 108C98 136 103 149 109 159C113 166 111 177 120 189
          L145 193 160 180 144 -2Z"/>
        <path fill="#51392f" d="M125 58C126 87 114 102 119 124L121 118
          C121 144 136 156 136 171L134 166C136 175 140 182 148 190
          L161 190 155 94 132 51Z"/>
        {/* Grain parts around an old branch scar, then rejoins below it. */}
        <path fill="#b57c51" d="M68 93C62 102 59 115 62 121C65 126 70 116 71 108
          C70 115 67 118 65 117C62 113 66 102 68 93Z"/>
        <path fill="#744733" d="M68 102Q71 103 70 108L68 116 64 120
          Q61 119 62 114L65 106Z"/>
        <path fill="#ba8154" d="M68 106Q69 108 67 113L64 116 65 111Z"/>
        {/* Broken lips catch the hearth light on the left edge of bark plates. */}
        <path fill="#d39a63" d="M28 69C31 87 28 97 25 105L25 111
          C31 98 33 86 28 69ZM31 131C28 149 24 161 18 171L21 169
          C17 176 13 182 9 185C22 179 29 157 31 131Z"/>
        <path fill="#bc855a" d="M44 137C43 154 38 165 32 175L35 173
          C33 178 30 181 26 184C38 179 44 159 44 137ZM89 90
          C90 102 86 111 85 122L87 119C87 130 84 135 82 141C89 130 92 107 89 90Z"/>
        <path fill="#79503b" d="M82 147C80 157 81 167 75 177L71 182
          C76 181 79 176 82 171L81 178C85 170 84 157 82 147Z"/>
        <path fill="#926047" d="M107 72C106 91 101 105 105 119L107 116
          C106 132 113 143 116 149C107 137 101 123 101 110C101 98 105 83 107 72Z"/>
        {/* Short splits break the long ridges where individual plates lift. */}
        <path fill="#976646" d="M23 122L24 111 22 108 24 101 21 108 22 112Z
          M36 153L39 142 38 138 42 127 37 137 37 142Z"/>
        <path fill="#80523c" d="M73 160L75 150 73 145 76 134 72 144 73 150 70 158Z
          M90 160L91 153 90 148 92 139 89 148Z"/>
        <path fill="#5f4234" d="M127 159L124 149 125 144 122 136 126 143 126 149 130 160Z"/>
      </g>
      <path d={trunkContour} fill="none" stroke="#3c2a29" strokeWidth="2.4" strokeLinejoin="round"/>
    </svg>
    <g mask="url(#fir-needle-shadow)">
      <svg {...frame}><path d={trunkContour} fill="#332c2b" opacity=".48"/></svg>
    </g>
  </svg>
}

export function TreeGifts({ onNewTask, disabled }) {
  return <div className="tree-gifts" id="tree-gifts">
    <TreeTrunk/>
    <TreePresents onNewTask={onNewTask} disabled={disabled}/>
  </div>
}
