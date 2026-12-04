import { useLayoutEffect, useRef, useState } from 'react'
import { TreeBoughs } from './TreeCanopy.jsx'
import TaskOrnament from './TaskOrnament.jsx'
import { measureBranches, placePin } from './branchPlacement.js'

export default function BranchField({ status, title, registry, tasks, matches, positions, dragged, savingPin, deleting,
  locked, menu, onEditTask, openActions, drag }) {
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

  return <div className="ornament-field" ref={field}>
    <TreeBoughs status={status} />
    <ul className="tree-ornaments" aria-label={title + ' tasks'}>
      {tasks.filter(task => matches.has(task.id)).map(task => {
        const pin = placePin(geometry, positions.get(task.id))
        return <li key={task.id} className="hanging-task" data-lifted={dragged === task.id || undefined}
          style={{ left: pin.x * 100 + '%', top: pin.y < 0 ? pin.y * (geometry?.above ?? 0) : pin.y * 100 + '%',
            '--twig-direction': pin.x < .5 ? -1 : 1 }}>
          {task.id !== savingPin && <span className="hook-marker" aria-hidden="true" />}
          <TaskOrnament task={task} disabled={locked} onEdit={onEditTask} onActions={openActions}
            menuOpen={menu?.id === task.id} onPointerDown={drag.pointerDown} onPickUp={drag.pickUp}
            dragging={dragged === task.id} deleting={deleting === task.id} />
        </li>
      })}
    </ul>
  </div>
}
