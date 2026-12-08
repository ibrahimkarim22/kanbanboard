import assert from 'node:assert/strict'
import test from 'node:test'
import { boughLayers, dressBough } from '../src/components/boughDrawing.js'

test('the visible runs between supports still bow on the widest branches', () => {
  const width = 1480
  for (const [order, start, end] of [[1, .282, .426], [2, .372, .498]]) {
    const layers = boughLayers({ width, height: 1392, start: width * start, end: width * end, order, markerHeight: 0 })
    for (const [index, sheet] of layers.entries()) {
      const cord = dressBough(sheet, index, { order }, 1.42)
      const first = cord.lights[0], last = cord.lights.at(-1)
      const supports = [first, ...cord.hitches.filter(p => p.x > first.x && p.x < last.x), last]
      for (let i = 1; i < supports.length; i++) {
        const left = supports[i - 1], right = supports[i]
        const span = right.x - left.x
        if (span < sheet.width / 4) continue
        const midpoint = (left.x + right.x) / 2
        const t = (midpoint - cord.point(0).x) / (cord.point(1).x - cord.point(0).x)
        const sag = cord.point(t).y - (left.y + right.y) / 2
        assert.ok(sag > span * .045, `Light wire on region ${order}, tier ${index + 1} looks straight`)
      }
    }
  }
})

test('each tier keeps its cord and bulb positions when the tree is redrawn', () => {
  const layers = boughLayers({ width: 800, height: 1120, start: 218, end: 350, order: 1, markerHeight: 0 })
  const draw = () => layers.map((sheet, i) => dressBough(sheet, i, { order: 1 }, 1))
  const first = draw()
  const next = draw()
  const slopes = []
  for (const [i, cord] of first.entries()) {
    assert.equal(cord.wire, next[i].wire)
    assert.deepEqual(cord.lights, next[i].lights)
    for (const bulb of cord.lights) {
      assert.deepEqual(cord.point(bulb.t), { x: bulb.x, y: bulb.y })
    }
    slopes.push(cord.point(.88).y - cord.point(.12).y)
  }
  assert(slopes.some(slope => slope < -15) && slopes.some(slope => slope > 15))
  assert(first.at(-1).lights[first.at(-1).interactive], 'The last tier needs a visible interactive bulb')
})

test('red, blue and yellow bulbs repeat at equal distances along each visible wire', () => {
  const colors = ['red', 'blue', 'yellow']
  function arcLength(point, from, to) {
    let previous = point(from)
    let length = 0
    for (let i = 1; i <= 96; i++) {
      const next = point(from + (to - from) * i / 96)
      length += Math.hypot(next.x - previous.x, next.y - previous.y)
      previous = next
    }
    return length
  }
  for (const width of [390, 1280]) {
    const unit = Math.min(1.42, Math.max(.78, width / 890))
    for (const [order, start, end] of [[0, .12, .28], [1, .3, .43], [2, .38, .5]]) {
      const layers = boughLayers({ width, height: order ? 1392 : 230, start: width * start, end: width * end,
        order, markerHeight: 0 })
      for (const [i, layer] of layers.entries()) {
        const { lights, point } = dressBough(layer, i, { order }, unit)
        assert.ok(lights.length >= 3)
        const firstColor = colors.indexOf(lights[0].color)
        assert.ok(firstColor >= 0)
        assert.ok(lights.every((lamp, i) => lamp.color === colors[(firstColor + i) % colors.length]))
        const gaps = lights.slice(1).map((lamp, j) => arcLength(point, lights[j].t, lamp.t))
        const shortest = Math.min(...gaps), longest = Math.max(...gaps)
        assert.ok(longest - shortest < 1,
          `${width}px region ${order} tier ${i}: socket gaps span ${shortest.toFixed(2)} to ${longest.toFixed(2)}px`)
      }
    }
  }
})

test('every tier shares one bulb scale and centers its switch on the hanging glass', () => {
  for (const width of [390, 1280]) {
    const unit = Math.min(1.42, Math.max(.78, width / 890))
    const scales = new Set()
    for (const [order, start, end] of [[0, .12, .28], [1, .3, .43], [2, .38, .5]]) {
      const layers = boughLayers({ width, height: order ? 810 : 210, start: width * start, end: width * end,
        order, markerHeight: 0 })
      for (const [i, layer] of layers.entries()) {
        const cord = dressBough(layer, i, { order }, unit)
        scales.add(cord.bulbScale)
        assert.ok(cord.lights.some(lamp => lamp.steady))
        const active = cord.lights[cord.interactive]
        const angle = active.angle * Math.PI / 180
        const reach = cord.bulbScale * (active.drop + 13)
        assert.ok(Math.abs(cord.interactiveCenter.x - (active.x - reach * Math.sin(angle))) < 1e-8)
        assert.ok(Math.abs(cord.interactiveCenter.y - (active.y + reach * Math.cos(angle))) < 1e-8)
      }
    }
    assert.equal(scales.size, 1)
  }
})

test('room strands keep lit bulbs between their animated accents', () => {
  for (const width of [390, 1280, 1480]) {
    const unit = Math.min(1.42, Math.max(.78, width / 890))
    const layers = boughLayers({ width, height: 1120, start: width * .38, end: width * .5, order: 2, markerHeight: 0 })
    for (const [i, layer] of layers.entries()) {
      const { lights } = dressBough(layer, i, { order: 2 }, unit)
      const moving = lights.filter(lamp => lamp.twinkles).length
      assert.ok(moving >= 1 && moving <= 2, `${width}px room tier ${i} has ${moving} pulsing bulbs`)
      assert.ok(lights.length > moving * 2)
    }
  }
})
