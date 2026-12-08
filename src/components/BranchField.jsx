import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { TreeBoughs } from './TreeCanopy.jsx'
import TaskOrnament from './TaskOrnament.jsx'
import { measureBranches, pinToPixels, projectVisiblePins } from './branchPlacement.js'

function RoomBulbReflections({ geometry, placed, dragged }) {
  return <svg className="tree-bulb-reflections" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="ornament-light-rim">
        <stop offset=".67" stopColor="black"/>
        <stop offset=".87" stopColor="black" stopOpacity=".88"/>
        <stop offset="1" stopColor="black" stopOpacity="0"/>
      </radialGradient>
      <mask id="room-garland-receivers" maskUnits="userSpaceOnUse" x="-10%" y="-25%" width="120%" height="150%">
        <rect x="-10%" y="-25%" width="120%" height="150%" fill="white"/>
        {geometry && placed.filter(({ task }) => task.id !== dragged).map(({ task, pin }) => {
          const { x, y } = pinToPixels(geometry, pin)
          const scale = geometry.glass / 160
          // Match the hanging ball in its 160 × 176 drawing. Its body
          // occludes a bulb behind it; only the curved rim catches that light.
          return <ellipse key={task.id} cx={x - geometry.glass * .056} cy={y - 1 + 107 * scale}
            rx={59 * scale} ry={57 * scale} fill="url(#ornament-light-rim)"/>
        })}
      </mask>
    </defs>
    <use href="#room-garland-light" mask="url(#room-garland-receivers)"/>
  </svg>
}

export default function BranchField({ status, title, registry, tasks, matches, positions, dragged, savingPin, deleting,
  locked, menu, openActions, drag }) {
  const field = useRef(null)
  const [geometry, setGeometry] = useState(null)
  useLayoutEffect(() => {
    const node = field.current
    const fields = registry.current
    const crown = status === 'progress' ? node.closest('.tree-stage').querySelector('.star-foliage') : null
    const drawings = [node.querySelector('.tree-bough-ink'), ...(crown?.querySelectorAll('.tree-bough-ink') ?? [])]
    fields[status] = { node, geometry: null }
    function measure() {
      // TreeBoughs publishes its viewBox after measuring the responsive field.
      if (!node.offsetWidth || drawings.some(ink => ink.viewBox.baseVal.width !== ink.clientWidth ||
        ink.viewBox.baseVal.height !== ink.clientHeight)) return
      const next = measureBranches(node, crown)
      fields[status] = { node, geometry: next }
      setGeometry(next)
    }
    measure()
    const paint = new MutationObserver(measure)
    drawings.forEach(ink => paint.observe(ink, { attributes: true, attributeFilter: ['viewBox'] }))
    const dimensions = new ResizeObserver(measure)
    dimensions.observe(node)
    if (crown) {
      dimensions.observe(crown)
      dimensions.observe(node.closest('.tree-region').querySelector('.zone-label h2'))
    }
    return () => {
      dimensions.disconnect()
      paint.disconnect()
      delete fields[status]
    }
  }, [registry, status])

  const displayPins = useMemo(() => projectVisiblePins(geometry, tasks, positions), [geometry, tasks, positions])
  const placed = tasks.filter(task => matches.has(task.id)).map(task => ({
    task, pin: displayPins.get(task.id),
  }))
  return <div className="ornament-field" ref={field}>
    <TreeBoughs status={status} />
    <ul className="tree-ornaments" aria-label={title + ' tasks'}>
      {placed.map(({ task, pin }) => <li key={task.id} className="hanging-task" data-lifted={dragged === task.id || undefined}
        style={{ left: pin.x * 100 + '%', top: pin.y < 0 ? pin.y * (geometry?.above ?? 0) : pin.y * 100 + '%',
          '--twig-direction': pin.x < .5 ? -1 : 1 }}>
        {task.id !== savingPin && <span className="hook-marker" aria-hidden="true" />}
        <TaskOrnament task={task} disabled={locked} onActions={openActions}
          menuOpen={menu?.id === task.id} onPointerDown={drag.pointerDown} onPickUp={drag.pickUp}
          dragging={dragged === task.id} deleting={deleting === task.id} />
      </li>)}
    </ul>
    {status === 'todo' && <RoomBulbReflections geometry={geometry} placed={placed} dragged={dragged}/>}
  </div>
}
