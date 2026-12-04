import assert from 'node:assert/strict'
import test from 'node:test'
import { boughLayers, dressBough } from '../src/components/boughDrawing.js'

test('each tier keeps its cord and bulb positions when the tree is redrawn', () => {
  const layers = boughLayers({ width: 800, height: 1120, start: 218, end: 350, order: 1, markerHeight: 0 })
  const draw = () => layers.map((sheet, i) => dressBough(sheet, i, { order: 1 }, 1))
  const first = draw()
  const next = draw()
  const slopes = []
  for (const [i, { front, crossing }] of first.entries()) {
    assert.equal(front.wire, next[i].front.wire)
    assert.deepEqual(front.lights, next[i].front.lights)
    assert.equal(crossing?.wire, next[i].crossing?.wire)
    for (const bulb of front.lights) {
      assert.deepEqual(front.point(bulb.t), { x: bulb.x, y: bulb.y })
    }
    slopes.push(front.point(.88).y - front.point(.12).y)
  }
  assert(slopes.some(slope => slope < -15) && slopes.some(slope => slope > 15))
  assert(first.some(s => s.crossing))
})
