import assert from 'node:assert/strict'
import test from 'node:test'
import { buildRailway, trainScale } from '../src/components/railwayJourney.js'
import { treeRailwayRoute } from '../src/components/treeRailwayRoute.js'

const desktop = { width: 1280, roomHeight: 1350, stationX: 116, stationY: 1209 }
const phone = { width: 390, roomHeight: 1556, stationX: 37, stationY: 1523 }
const drawing = { width: 1904, roomHeight: 1374, stationX: 126, stationY: 1217 }
const start = leg => leg.curves[0][0]
const end = leg => leg.curves.at(-1)[3]
const near = (a, b) => Math.abs(a - b) < 1e-7

for (const view of [desktop, phone]) {
  test(`the ${view.width}px train flies through the room and only reverses offscreen`, () => {
    const legs = treeRailwayRoute(view)
    const directions = legs.map(leg => Math.sign(end(leg)[0] - start(leg)[0]))
    assert.deepEqual(directions, [-1, 1, -1, 1, -1, 1, -1, -1])
    assert.deepEqual(legs.map(leg => leg.depth), ['back', 'front', 'back', 'front', 'front', 'front', 'back', 'back'])
    assert.deepEqual(legs.map(leg => Boolean(leg.continues)), [false, false, false, false, false, false, true, true])
    const overhead = 48 * trainScale(view.width)
    for (const [index, leg] of legs.entries()) {
      for (let i = 1; i < leg.curves.length; i++) {
        assert.deepEqual(leg.curves[i][0], leg.curves[i - 1][3], 'The rail stays continuous through each pass')
      }
      const nextStart = start(legs[(index + 1) % legs.length])
      if (leg.continues) {
        assert(near(end(leg)[0], nextStart[0]) && near(end(leg)[1], nextStart[1]))
      } else {
        assert(near(end(leg)[0], directions[index] < 0 ? 0 : view.width))
        assert(near(end(leg)[0], nextStart[0]), 'Exit and subsequent entry share a side of the stage')
        assert(!near(end(leg)[1], nextStart[1]), 'The train reappears at a different elevation')
      }
    }
    assert.deepEqual(start(legs[0]), [view.stationX, view.stationY])
    assert.deepEqual(end(legs.at(-1)), start(legs[0]))
    const journey = buildRailway(view)
    for (const [index, leg] of journey.legs.entries()) {
      for (const point of leg.runningRail) {
        assert(point.y > overhead && point.y < view.roomHeight, 'The engine stays in the room at every elevation')
        assert.equal(Math.sign(point.dx), directions[index], 'Each pass keeps its heading throughout')
        assert(Math.abs(point.dy / point.dx) < 1, 'The climb stays gentle enough for a side-on train')
      }
    }
    const [, takeoff, behindBranches, upper, middle, lower] = journey.legs
    const elevations = leg => leg.runningRail.map(point => point.y)
    assert(Math.max(...elevations(upper)) + overhead < Math.min(...elevations(behindBranches), ...elevations(middle)),
      'The window-top pass is visibly higher than both central tracks')
    assert(Math.max(...elevations(behindBranches), ...elevations(middle)) + overhead < Math.min(...elevations(lower)),
      'The eastbound return has its own space below the central tracks')
    assert(takeoff.runningRail[0].y > view.roomHeight * .8, 'The eastbound crossing starts by the gifts')
    assert(takeoff.runningRail.at(-1).y < takeoff.runningRail[0].y - view.width * .08, 'The foreground pass lifts away from the floor')
    for (const leg of [legs[0], legs.at(-1)]) {
      assert(leg.curves.flat().every(([, y]) => near(y, view.stationY)), 'Level track through the station')
    }
  })

  test(`the ${view.width}px eastbound train leaves a level trestle before climbing`, () => {
    const [, bridgeRun] = treeRailwayRoute(view)
    const { x, endX, railY, groundY } = bridgeRun.trestle
    assert(x >= 0 && endX > x && endX < view.width / 2)
    assert(railY < groundY && groundY <= view.roomHeight)
    const deck = bridgeRun.curves.filter(curve => curve[0][0] < endX - 1e-7 && curve[3][0] > x + 1e-7)
    assert(deck.length && deck[0][0][0] <= x + 1e-7 && deck.at(-1)[3][0] >= endX - 1e-7)
    assert(deck.flat().every(([, y]) => near(y, railY)), 'The rails and bridge deck share one elevation')
  })
}

test('the seven passes follow the marked rail heights at the fireplace, tree and window', () => {
  const { legs } = buildRailway(drawing)
  // Points on the strokes in the sketch, independent of the production Bézier control points.
  // The railway sampler measures the lower rail, a few pixels below the stroke center.
  const landmarks = [
    [[0, 1217]],
    [[0, 1342], [420, 1342], [950, 1294], [1630, 1016], [1904, 846]],
    [[1904, 589], [1533, 505], [400, 365], [0, 282]],
    [[0, 158], [158, 165], [714, 126], [1290, 105], [1904, 105]],
    [[1904, 419], [1470, 468], [680, 512], [220, 554], [0, 576]],
    [[0, 709], [460, 729], [1280, 739], [1904, 763]],
    [[1904, 1117], [1810, 1157], [1230, 1201]],
    [[drawing.stationX, drawing.stationY]],
  ]
  for (const [index, points] of landmarks.entries()) {
    const samples = legs[index].runningRail
    for (const [x, y] of points) {
      assert(samples.some(sample => Math.abs(sample.x - x) <= 6 && Math.abs(sample.y - y) <= 24),
        `Pass ${Math.min(index + 1, 7)} should run near (${x}, ${y}) in the sketch`)
    }
  }
})

test('a taller room carries the platform and trestle with the floor while the flying crossings follow the room', () => {
  const growth = 427
  const taller = { ...desktop, roomHeight: desktop.roomHeight + growth, stationY: desktop.stationY + growth }
  const original = treeRailwayRoute(desktop)
  const resized = treeRailwayRoute(taller)
  for (const point of [start(resized[0]), end(resized.at(-1))]) {
    assert.deepEqual(point, [desktop.stationX, desktop.stationY + growth])
  }
  assert(near(resized[1].trestle.railY, original[1].trestle.railY + growth))
  assert(near(resized[1].trestle.groundY, original[1].trestle.groundY + growth))
  for (const index of [2, 3, 4, 5]) {
    const before = start(original[index]), after = start(resized[index])
    assert.equal(after[0], before[0])
    assert(after[1] > before[1] && after[1] < before[1] + growth,
      'An elevated crossing remains anchored between the ceiling and the floor')
  }
})
