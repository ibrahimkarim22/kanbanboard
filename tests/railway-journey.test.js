import assert from 'node:assert/strict'
import test from 'node:test'
import { buildRailway, engineDistance, stationSignalAspect, vehiclePosition } from '../src/components/railwayJourney.js'
import { treeRailwayRoute } from '../src/components/treeRailwayRoute.js'

const views = [
  { width: 1917, roomHeight: 1384, stationX: 175, stationY: 1240 },
  { width: 320, roomHeight: 1556, stationX: 37, stationY: 1523 },
]

// A car is still crossing the boundary while even its buffers or roof are in view.
const artwork = { engine: [50, 48], tender: [28, 36], coach: [47, 40] }
const axles = { engine: [-28, -11, 6, 25, 37], tender: [-16, 0, 16], coach: [-32, -23, 23, 32] }

function lowerRail(track) {
  const rails = track.rails.slice(1).split('M').map(path =>
    path.split('L').map(point => point.split(' ').map(Number)))
  const lower = rails[rails[0][0][1] > rails[1][0][1] ? 0 : 1]
  return lower[0][0] > lower.at(-1)[0] ? lower.reverse() : lower
}

function railHeightAt(rail, x) {
  const end = rail.findIndex(point => point[0] >= x)
  if (end <= 0) return null
  const [x0, y0] = rail[end - 1], [x1, y1] = rail[end]
  return y0 + (x - x0) / (x1 - x0) * (y1 - y0)
}

function inFrame(position, kind, scale, width) {
  if (!position) return false
  const [halfWidth, height] = artwork[kind]
  const wheelSpan = halfWidth * scale * Math.abs(position.dx)
  const roofOffset = Math.sign(position.dx) * position.dy * height * scale
  return position.x + wheelSpan + Math.max(0, roofOffset) > 0 &&
    position.x - wheelSpan + Math.min(0, roofOffset) < width
}

for (const view of views) {
  test(`the ${view.width}px station clears before departure and shows stop as the train brakes`, () => {
    const journey = buildRailway(view)
    const end = journey.duration
    assert.equal(stationSignalAspect(journey, 0), 'red')
    assert.equal(stationSignalAspect(journey, 2.99), 'red')
    assert.equal(stationSignalAspect(journey, 3), 'green')
    assert.equal(engineDistance(journey, 3.5), 0)
    assert.equal(stationSignalAspect(journey, 4.5), 'green')
    assert(engineDistance(journey, 4.5) > 0)
    assert.equal(stationSignalAspect(journey, end - 1.41), 'green')
    assert.equal(stationSignalAspect(journey, end - 1.4), 'red')
    assert(engineDistance(journey, end - .5) > engineDistance(journey, end - 1.4))
    assert.equal(stationSignalAspect(journey, end), 'red')
    assert.equal(engineDistance(journey, end), 0)
    assert.equal(stationSignalAspect(journey, end + 3.5), 'green')
  })

  test(`the ${view.width}px train departs and returns to the platform with two passenger coaches`, () => {
    const journey = buildRailway(view)
    assert.deepEqual(journey.cars.map(car => car.kind), ['engine', 'tender', 'coach', 'coach'])
    assert(journey.cars.every((car, index) => !index || car.offset > journey.cars[index - 1].offset))

    const parked = vehiclePosition(journey, engineDistance(journey, 0))
    assert.equal(parked.x, view.stationX)
    assert(Math.abs(parked.y - lowerRail(journey.legs[0].track)[0][1]) < .06)
    assert.equal(engineDistance(journey, 3), 0)
    assert(vehiclePosition(journey, engineDistance(journey, 4.5)).x < parked.x)
    const arriving = vehiclePosition(journey, engineDistance(journey, journey.duration - .02))
    assert(Math.hypot(arriving.x - parked.x, arriving.y - parked.y) < .1)
    assert(arriving.dx < -.99 && parked.dx < -.99)
    for (const { kind, offset } of journey.cars) {
      const atStart = vehiclePosition(journey, -offset * journey.scale, kind)
      assert.deepEqual(vehiclePosition(journey, engineDistance(journey, journey.duration + 2) - offset * journey.scale, kind), atStart)
    }
  })

  test(`every wheel on the ${view.width}px train touches the painted lower rail in both directions`, () => {
    const journey = buildRailway(view)
    for (const leg of journey.legs) {
      const rail = lowerRail(leg.track)
      for (const [kind, wheels] of Object.entries(axles)) {
        for (let s = leg.start; s < leg.end; s += 6) {
          const car = vehiclePosition(journey, s, kind)
          for (const axle of wheels) {
            // In the SVG artwork every tread ends at local y = 0.
            const x = car.x + axle * journey.scale * car.dx
            const y = car.y + axle * journey.scale * car.dy
            const railY = railHeightAt(rail, x)
            if (railY === null) continue
            const normalGap = Math.abs((railY - y) * car.dx)
            assert(normalGap <= journey.trackScale * 1.25, `${kind} axle ${axle} at ${s} misses the rail by ${normalGap}px`)
          }
        }
      }
    }
  })

  test(`the ${view.width}px train clears one crossing completely before entering the next`, () => {
    const journey = buildRailway(view)
    const route = treeRailwayRoute(view)
    // Consecutive connected pieces (e.g. track behind and in front of
    // the trunk) are parts of the same crossing. Arrival joins departure.
    let group = 0
    const crossing = route.map((_, index) => {
      if (index > 0 && !route[index - 1].continues) group++
      return group
    })
    if (route.at(-1).continues) {
      for (let i = crossing.length - 1; i >= 0 && crossing[i] === group; i--) crossing[i] = crossing[0]
    }
    assert(new Set(crossing).size > 1)

    for (let lead = 0; lead < journey.length; lead += 4 * journey.scale) {
      const occupied = new Set()
      for (const { kind, offset } of journey.cars) {
        const s = (lead - offset * journey.scale + journey.length) % journey.length
        if (!inFrame(vehiclePosition(journey, s, kind), kind, journey.scale, view.width)) continue
        const leg = journey.legs.findIndex(leg => s >= leg.entry && s < leg.exit)
        assert(leg >= 0, 'An offstage transfer painted a car inside the scene')
        occupied.add(crossing[leg])
      }
      assert(occupied.size <= 1, `Cars occupy different crossings at distance ${lead}`)
    }

    journey.legs.forEach((leg, i) => {
      if (route[i].continues) return
      const next = journey.legs[(i + 1) % journey.legs.length]
      for (const s of [leg.exit - .01, next.entry + .01]) {
        for (const kind of Object.keys(artwork)) {
          const position = vehiclePosition(journey, s, kind)
          assert(position)
          assert(!inFrame(position, kind, journey.scale, view.width), 'The train changed tracks with part of a car still visible')
        }
      }
    })
  })
}
