import assert from 'node:assert/strict'
import test from 'node:test'
import { pinToPixels, projectVisiblePins } from '../src/components/branchPlacement.js'

const geometry = {
  width: 393, height: 850, above: 350, card: 156, glass: 120,
  mobileCrop: true, minPinX: 87, maxPinX: 306,
  polygons: [[{ x: 87, y: -300 }, { x: 306, y: -300 }, { x: 306, y: 650 }, { x: 87, y: 650 }]],
}
const tasks = ['left', 'leftNeighbor', 'right', 'visible', 'crown'].map(id => ({ id }))
const pins = new Map([
  ['left', { x: .02, y: .36 }], ['leftNeighbor', { x: .05, y: .36 }],
  ['right', { x: .98, y: .7 }], ['visible', { x: .5, y: .1 }],
  ['crown', { x: .01, y: -.6 }],
])

test('cropped mobile pins stay visible without changing saved desktop positions', () => {
  const original = structuredClone(pins)
  const projected = projectVisiblePins(geometry, tasks, pins)
  assert.equal(projected.size, tasks.length)
  for (const pin of projected.values()) {
    const { x, y } = pinToPixels(geometry, pin)
    assert.ok(x >= geometry.minPinX - 1e-6 && x <= geometry.maxPinX + 1e-6)
    assert.ok(y >= -300 - 1e-6 && y <= 650 + 1e-6)
  }
  assert.deepEqual(projected.get('visible'), pins.get('visible'))
  assert.notDeepEqual(projected.get('left'), projected.get('leftNeighbor'))
  assert.deepEqual(projectVisiblePins(geometry, tasks, pins), projected)
  assert.deepEqual(pins, original)
  assert.deepEqual(projectVisiblePins(null, tasks, pins), pins)
})

test('mobile projection stays in bounds while the foliage is being measured', () => {
  const projected = projectVisiblePins({ ...geometry, polygons: [] }, tasks, pins)
  for (const pin of projected.values()) {
    const { x } = pinToPixels(geometry, pin)
    assert.ok(x >= geometry.minPinX - 1e-6 && x <= geometry.maxPinX + 1e-6)
  }
})
