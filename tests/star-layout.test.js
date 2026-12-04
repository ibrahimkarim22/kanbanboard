import assert from 'node:assert/strict'
import test from 'node:test'
import { layoutStar, starRatio } from '../src/components/starLayout.js'

test('short titles only grow the drop target when their measured boxes need the space', () => {
  const empty = layoutStar([], 350)
  const tea = { id: 'tea', w: 27, h: 34 }
  const one = layoutStar([tea], 350, empty)
  assert.equal(one.width, empty.width)

  const short = layoutStar([tea, { id: 'gifts', w: 74, h: 34 }], 350, one)
  assert.ok(short.width > one.width && short.width < 215)
  const wrapped = layoutStar([tea, { id: 'gifts', w: 220, h: 115 }], 350, short)
  assert.ok(wrapped.width > short.width)
  assert.equal(layoutStar([tea], 350, wrapped).width, one.width)
})

test('reopening a completed name releases space and the next addition preserves the remaining constellation', () => {
  const names = Array.from({ length: 20 }, (_, i) => ({
    id: 'reverse-' + i, w: i === 4 ? 255 : 82 + i % 6 * 9, h: i === 4 ? 94 : 34,
  }))
  const full = layoutStar(names, 346)
  const remaining = names.filter((_, i) => i !== 4)
  const smaller = layoutStar(remaining, 346, full)
  assert.ok(smaller.width < full.width)
  assert.equal(smaller.height, smaller.width * starRatio)
  const added = layoutStar([...remaining, { id: 'another', w: 102, h: 34 }], 346, smaller)
  // This title fits inside the hole left by the larger one.
  assert.equal(added.width, smaller.width)
  for (const { id } of remaining) assert.deepEqual(added.positions.get(id), smaller.positions.get(id))
})

test('an unchanged board packs reproducibly and a shrinking board can return to an empty star', () => {
  const names = Array.from({ length: 50 }, (_, i) => ({
    id: 'name-' + i, w: i % 7 === 0 ? 256 : 124, h: i % 7 === 0 ? 190 : 34,
  }))
  let layout = layoutStar(names, 288)
  assert.deepEqual(layout, layoutStar(names, 288))
  while (names.length) {
    names.splice(Math.floor(names.length / 3), 1)
    const next = layoutStar(names, 288, layout)
    assert.ok(next.width <= layout.width)
    assert.equal(next.positions.size, names.length)
    layout = next
  }
  assert.equal(layout.width, layoutStar([], 288).width)
})
