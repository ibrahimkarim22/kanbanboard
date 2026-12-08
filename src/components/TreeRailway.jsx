import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { buildRailway, engineDistance, stationSignalAspect, vehiclePosition } from './railwayJourney.js'
import { StationArtwork, TrainArtwork, TrainCarArtwork, TrainWheelArtwork } from './TrainArtwork.jsx'
import RoomTrestle from './RoomTrestle.jsx'
import '../scss/_railway.scss'

const depths = ['back', 'front']
const kinds = ['engine', 'tender', 'coach']
const steamPuffCount = 14
const chimney = { x: 34, y: -46 }

function useRailwayLayout(layer) {
  const [layout, setLayout] = useState(null)
  useLayoutEffect(() => {
    const room = layer.current.parentElement
    const hearth = room.querySelector('.room-hearth')
    const gifts = room.querySelector('.tree-gifts')
    function measure() {
      const bounds = room.getBoundingClientRect()
      const fire = hearth.getBoundingClientRect()
      if (!bounds.width || !fire.height) return
      const width = bounds.width
      let platformY = fire.bottom + Math.min(24, Math.max(9, width * .013))
      if (width <= 760) {
        // The gift pile fills the phone's floor from side to side. Pull the
        // platform forward so the parked locomotive clears the ribbons.
        const giftEdge = gifts.getBoundingClientRect().bottom
        platformY = Math.max(platformY, giftEdge + (bounds.bottom - giftEdge) * .34)
      }
      const next = {
        width, roomHeight: bounds.height,
        stationX: Math.max(37, fire.left - bounds.left + fire.width * .31),
        stationY: platformY - bounds.top,
      }
      setLayout(old => old && Object.keys(next).every(key => Math.abs(next[key] - old[key]) < .25) ? old : next)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(room)
    observer.observe(hearth)
    observer.observe(gifts)
    return () => observer.disconnect()
  }, [layer])
  return layout
}

function Track({ legs, depth, scale }) {
  return legs.filter(leg => leg.depth === depth).map(({ start, track, trestle }) => <g key={start}
    className={track.floating ? 'floating-track' : undefined}>
    {trestle && <RoomTrestle {...trestle} scale={scale}/>}
    {track.floating && <path d={track.rails} stroke="#efbe76" strokeOpacity=".13" strokeWidth={6.5 * scale}/>}
    <path d={track.sleepers} stroke={track.floating ? '#ad7952' : '#775647'} strokeWidth={2.7 * scale} strokeLinecap="round"/>
    <path d={track.rails} stroke="#423737" strokeWidth={2.5 * scale}/>
    <path d={track.rails} stroke={track.floating ? '#edca87' : '#beaa88'} strokeWidth={1.2 * scale}/>
  </g>)
}

function SteamArtwork() {
  return <g>
    <path d="M-10 2c-2-3 0-6 3-6 0-4 6-6 9-3 4-2 8 0 8 4 4 1 4 6 1 8-2 2-5 1-7 1-3 3-8 2-9 0-2 1-5-1-5-4Z" fill="#f0e7d9"/>
    <path d="M-9 2q1 3 5 2 3 3 7 1 5 2 9-2-1 5-7 4-4 3-9 0-5 0-5-5Z" fill="#beb9be"/>
  </g>
}

function steamPainter(journey, layers) {
  const { scale, speed, duration } = journey
  // Keep a puff visible through the last coach, then let it disperse just
  // past the buffers. Whole cycles keep the exhaust continuous on arrival.
  const plumeLength = (chimney.x + journey.cars.at(-1).offset + 47) * scale
  const lifetime = duration / Math.round(duration / (plumeLength / speed * 1.27))
  const drawings = layers.map(layer => [...layer.querySelectorAll('.steam-puff')])
  for (const layer of drawings) {
    for (const node of layer) node.setAttribute('visibility', 'hidden')
  }
  const puffs = Array.from({ length: steamPuffCount }, (_, i) => ({
    phaseOffset: (i + Math.sin(i * 2.4) * .16) / steamPuffCount,
  }))
  return function paintSteam(seconds, inView) {
    let visible = false
    for (const [i, puff] of puffs.entries()) {
      const phase = seconds / lifetime + puff.phaseOffset
      const cycle = Math.floor(phase), age = phase - cycle
      if (cycle !== puff.cycle) {
        puff.cycle = cycle
        // A detached puff belongs to the chimney's position and depth at
        // emission, even after the locomotive leaves for the next crossing.
        const emitted = ((cycle - puff.phaseOffset) * lifetime + duration) % duration
        const lead = engineDistance(journey, emitted)
        const origin = vehiclePosition(journey, lead)
        puff.origin = origin
        if (origin) {
          const facing = Math.sign(origin.dx)
          origin.x += (chimney.x * origin.dx - chimney.y * facing * origin.dy) * scale
          origin.y += (chimney.x * origin.dy + chimney.y * facing * origin.dx) * scale
          // Fresh steam briefly carries some of the engine's momentum.
          puff.carry = (engineDistance(journey, emitted + .08) - lead + journey.length) % journey.length
        }
      }
      const origin = puff.origin
      const node = origin && inView(origin) ? drawings[origin.depth === 'front' ? 1 : 0][i] : null
      if (node !== puff.node) {
        puff.node?.setAttribute('visibility', 'hidden')
        node?.removeAttribute('visibility')
        puff.node = node
      }
      if (!node) continue
      visible = true
      const coast = puff.carry * (1 - Math.exp(-age * 20))
      const x = origin.x + origin.dx * coast - Math.sign(origin.dx) * age * 7 * scale
      const y = origin.y + origin.dy * coast - (49 + i % 3 * 4) * age * (2 - age) * scale
      const size = (.32 + age * 2.05) * scale
      const opacity = Math.min(1, age / .045) * .78 * (1 - age ** 2)
      node.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(size / 2).toFixed(4)})`
      node.style.opacity = opacity.toFixed(2)
    }
    return visible
  }
}

function carPainter(node) {
  node.setAttribute('visibility', 'hidden')
  const wheels = [...node.querySelectorAll('[data-wheel-radius]')]
  const rod = node.querySelector('[data-coupling-rod]')
  const piston = node.querySelector('[data-piston-link]')
  return { node, paint(point, driverRotation, runnerRotation, crankX, crankY) {
    // Reflect the side view on westbound track, keeping the boiler upright.
    const { x, y, dx, dy } = point
    const facing = Math.sign(dx)
    node.style.transform = `matrix(${dx}, ${dy}, ${-facing * dy}, ${facing * dx}, ${x.toFixed(2)}, ${y.toFixed(2)})`
    for (const wheel of wheels) {
      wheel.setAttribute('transform', wheel.dataset.wheelRadius === '8' ? driverRotation : runnerRotation)
    }
    if (!rod) return
    rod.setAttribute('transform', `translate(${crankX} ${crankY})`)
    piston.setAttribute('x1', 6 + crankX)
    piston.setAttribute('y1', -8 + crankY)
    piston.setAttribute('x2', 6 + crankX + Math.sqrt(16 ** 2 - (5 + crankY) ** 2))
  } }
}

function useTrainMotion(journey, back, front, ambient) {
  const phase = useRef(0)
  const wheelTravel = useRef(0)
  useLayoutEffect(() => {
    if (!journey) return
    const layers = [back.current, front.current]
    const signal = back.current.querySelector('.station-signal')
    const cars = layers.map(layer => [...layer.querySelectorAll('[data-car]')].map(carPainter))
    const paintSteam = steamPainter(journey, layers)
    const visibleCars = Array(journey.cars.length).fill(null)
    const room = front.current.parentElement
    const viewport = room.closest('.scene-scroll')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const scale = journey.scale
    // Include the roof, smoke and approach distance between offscreen checks.
    const margin = 150 * scale
    let frame, timer, previous, lastDistance, running
    let roomTop, roomHeight, viewHeight, viewWidth, viewTop, viewChanged, nearRoom

    function inView(point) {
      return point.y >= viewTop - margin && point.y <= viewTop + viewHeight + margin &&
        point.x >= -margin && point.x <= viewWidth + margin
    }
    function paint(seconds) {
      const aspect = stationSignalAspect(journey, seconds)
      if (signal.dataset.aspect !== aspect) signal.dataset.aspect = aspect
      const engine = engineDistance(journey, seconds)
      const steamVisible = running && paintSteam(seconds, inView)
      if (engine === lastDistance && !viewChanged) return steamVisible
      viewChanged = false
      if (lastDistance !== undefined) {
        const advance = engine - lastDistance
        wheelTravel.current += (advance < 0 ? advance + journey.length : advance) / scale
      }
      lastDistance = engine
      const angle = wheelTravel.current / 8
      const drivers = `rotate(${angle * 180 / Math.PI % 360})`
      const runners = `rotate(${wheelTravel.current / 5 * 180 / Math.PI % 360})`
      const crankX = 3.6 * Math.cos(angle), crankY = 3.6 * Math.sin(angle)
      let anyVisible = steamVisible
      journey.cars.forEach(({ kind, offset }, i) => {
        const point = vehiclePosition(journey, engine - offset * scale, kind)
        const car = point && inView(point) ? cars[point.depth === 'front' ? 1 : 0][i] : null
        if (car !== visibleCars[i]) {
          visibleCars[i]?.node.setAttribute('visibility', 'hidden')
          car?.node.removeAttribute('visibility')
          visibleCars[i] = car
        }
        if (car) {
          car.paint(point, drivers, runners, crankX, crankY)
          anyVisible = true
        }
      })
      return anyVisible
    }

    function cancelPaint() {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      frame = timer = undefined
    }
    function requestPaint() {
      clearTimeout(timer)
      timer = undefined
      if (nearRoom && frame === undefined && !document.hidden) frame = requestAnimationFrame(tick)
    }
    // The journey clock can advance in one step after a visit to the city.
    // No vehicle geometry or steam needs updating while the room is out of sight.
    function advance(now) {
      if (running) phase.current = (phase.current + Math.max(0, now - previous) / (1000 * journey.duration)) % 1
      previous = now
    }
    function tick(now) {
      frame = undefined
      advance(now)
      const visible = paint(phase.current * journey.duration)
      if (!running) return
      if (visible) requestPaint()
      else timer = setTimeout(requestPaint, 120)
    }
    function scrolled() {
      viewTop = viewport.scrollTop - roomTop
      nearRoom = viewTop + viewHeight >= -margin && viewTop <= roomHeight + margin
      if (!nearRoom) {
        if (frame !== undefined || timer !== undefined) cancelPaint()
        return
      }
      viewChanged = true
      requestPaint()
    }
    function measure() {
      const bounds = room.getBoundingClientRect()
      roomHeight = bounds.height
      roomTop = bounds.top - viewport.getBoundingClientRect().top + viewport.scrollTop
      viewWidth = viewport.clientWidth
      viewHeight = viewport.clientHeight
      scrolled()
    }
    function sync() {
      cancelPaint()
      advance(performance.now())
      running = ambient && !motion.matches && !document.hidden
      if (!ambient || motion.matches) {
        phase.current = 0
        lastDistance = undefined
      }
      viewChanged = true
      if (!nearRoom || document.hidden) return
      paint(phase.current * journey.duration)
      if (running) requestPaint()
    }
    measure()
    sync()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    // Star growth can move the whole room relative to the scrollport.
    observer.observe(room.closest('.tree-stage'))
    viewport.addEventListener('scroll', scrolled, { passive: true })
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelPaint()
      observer.disconnect()
      viewport.removeEventListener('scroll', scrolled)
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [journey, back, front, ambient])
}

export default memo(function TreeRailway({ ambient }) {
  const id = useId(), back = useRef(null), front = useRef(null)
  const layout = useRailwayLayout(back)
  const journey = useMemo(() => layout && buildRailway(layout), [layout])
  useTrainMotion(journey, back, front, ambient)
  return depths.map(depth => <div className={'tree-railway railway-' + depth} ref={depth === 'back' ? back : front}
    key={depth} aria-hidden="true">
    <svg className="railway-drawing" focusable="false">
      {depth === 'back' && <defs>
        <TrainWheelArtwork id={id}/>
        <g id={id + '-steam'}><SteamArtwork/></g>
        {kinds.map(kind => <g key={kind} id={id + '-' + kind}><TrainArtwork kind={kind} id={id}/></g>)}
      </defs>}
      {journey && depth === 'back' && <g className="railway-station"
        transform={`translate(${layout.stationX + 40 * journey.scale} ${layout.stationY - 6 * journey.scale}) scale(${journey.scale * 1.12})`}>
        <StationArtwork/>
      </g>}
      {journey && <g className="railway-track" fill="none" strokeLinejoin="round">
        <Track legs={journey.legs} depth={depth} scale={journey.trackScale}/>
      </g>}
    </svg>
    {journey && <>
      <div className="railway-exhaust">
        {Array.from({ length: steamPuffCount }, (_, i) => <svg className="steam-puff" visibility="hidden" key={i}
          focusable="false" viewBox="-18 -16 36 32" width="72" height="64">
          <use href={'#' + id + '-steam'} transform={`scale(${i % 2 ? -.94 : 1.1} 1) rotate(${(i % 5 - 2) * 7})`}/>
        </svg>)}
      </div>
      {journey.cars.map(({ kind, offset }) => {
        // Include the headlamp beam. Size the artwork at its final resolution,
        // with its wheel/rail contact point as the origin of the CSS transform.
        const width = kind === 'engine' ? 206 : 104
        const anchor = 52 * journey.scale
        return <svg key={offset} data-car={kind} visibility="hidden" focusable="false"
          viewBox={`-52 -52 ${width} 56`} width={width * journey.scale} height={56 * journey.scale}
          style={{ left: -anchor, top: -anchor, transformOrigin: `${anchor}px ${anchor}px` }}>
          <TrainCarArtwork kind={kind} id={id}/>
        </svg>
      })}
    </>}
  </div>)
})
