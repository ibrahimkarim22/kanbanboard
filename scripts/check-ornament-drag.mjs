import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { encodeAccount, guestBoard } from '../src/data/format.js'
import { guestKey } from '../src/data/guest.js'

const board = guestBoard()
const task = board.tasks.findLast(item => item.status === 'todo')
// Tiers are painted bottom-first so the upper branches overlap the lower ones.
// querySelector finds the lowest painted face before the other To Do tiers.
const lowestBoughSelector = '#region-todo .tree-tier .tree-branch-face'
for (let i = 0; i < 2; i++) {
  board.tasks.push({ ...task, id: 'finished-' + i, title: 'Finished task ' + (i + 1), status: 'done' })
}

async function point(locator, fraction = .5) {
  return locator.evaluate((element, fraction) => {
    const rect = element.getBoundingClientRect()
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height * fraction }
  }, fraction)
}

// Chromium needs a continuous contact to exercise native touch dragging.
async function pointer(page, touch) {
  if (touch) {
    const session = await page.context().newCDPSession(page)
    const send = (type, contact) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: contact ? [{ ...contact, id: 1 }] : [],
    })
    return {
      down: p => send('touchStart', p),
      move: p => send('touchMove', p),
      up: () => send('touchEnd'),
      click: p => page.touchscreen.tap(p.x, p.y),
    }
  }
  return {
    down: async p => { await page.mouse.move(p.x, p.y); await page.mouse.down() },
    move: p => page.mouse.move(p.x, p.y),
    up: () => page.mouse.up(),
    click: p => page.mouse.click(p.x, p.y),
  }
}

async function center(locator) {
  await locator.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
}

function paint(locator) {
  return locator.locator('.ornament-ball').evaluate(ball => ({
    color: getComputedStyle(ball).fill,
    edge: getComputedStyle(ball).stroke,
    silhouette: ball.getAttribute('d'),
  }))
}

async function checkInscription(ornament, title) {
  const lettering = ornament.locator('.ornament-rest-title')
  assert.equal(await lettering.textContent(), title)
  const result = await lettering.evaluate(label => {
    const ball = label.closest('.ornament-open').querySelector('.ornament-ball')
    const bounds = label.getBoundingClientRect()
    const inverse = ball.getScreenCTM().inverse()
    const inside = [bounds.left, bounds.right].every(x => [bounds.top, bounds.bottom].every(y =>
      ball.isPointInFill(new DOMPoint(x, y).matrixTransform(inverse))))
    function luminance(color) {
      const channels = color.match(/[\d.]+/g).slice(0, 3).map(value => {
        const channel = Number(value) / 255
        return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4
      })
      return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722
    }
    const ink = luminance(getComputedStyle(label).color)
    const fill = luminance(getComputedStyle(ball).fill)
    return {
      inside: bounds.width > 0 && bounds.height > 0 && inside,
      contrast: (Math.max(ink, fill) + .05) / (Math.min(ink, fill) + .05),
    }
  })
  assert(result.inside, 'Visible lettering should fit inside the painted ball: ' + title)
  assert(result.contrast >= 4.5, 'Small lettering needs sufficient contrast on its ball: ' + title)
}

async function checkPaintedLandmark(page, selector) {
  const landmark = page.locator(selector)
  await landmark.scrollIntoViewIfNeeded()
  const bounds = await landmark.boundingBox()
  const scene = await page.locator('.scene-scroll').boundingBox()
  const x = Math.max(bounds.x, scene.x)
  const y = Math.max(bounds.y, scene.y)
  const width = Math.min(bounds.x + bounds.width, scene.x + scene.width) - x
  const height = Math.min(bounds.y + bounds.height, scene.y + scene.height) - y
  assert(width > 0 && height > 0, selector + ' should come into view')
  const options = { animations: 'disabled', clip: { x, y, width, height } }
  const visible = await page.screenshot(options)
  const hidden = await page.screenshot({ ...options, style: selector + ' { visibility: hidden !important; }' })
  assert(!visible.equals(hidden), selector + ' must be visible in the painted scene, even behind the tree')
}

async function checkSnowAgainstCity(page) {
  const samples = await page.evaluate(async () => {
    const scene = document.querySelector('.scene-scroll')
    const city = document.querySelector('#region-progress')
    const nearWindow = city.querySelector('.city-window-cat')
    const theatre = city.querySelector('.fox-sign-lights')
    const tower = city.querySelector('.gm-roof-beacon')
    const apartments = city.querySelector('.city-apartments')
    const snow = document.querySelector('.outdoor-snow canvas')
    const entry = scene.scrollTop + city.getBoundingClientRect().top - scene.getBoundingClientRect().top
    const lowerCity = entry + city.offsetHeight - scene.clientHeight
    const step = scene.clientHeight / 4
    const positions = []
    // Cross both boundaries in both directions, including the middle of the
    // city where the old scenery used to stop following the scroll.
    for (const top of [entry - step, entry, lowerCity, lowerCity + step, lowerCity, entry, entry - step]) {
      scene.scrollTo({ top, behavior: 'instant' })
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      positions.push({
        scroll: scene.scrollTop,
        snow: snow.getBoundingClientRect().top,
        near: nearWindow.getBoundingClientRect().top,
        theatre: theatre.getBoundingClientRect().top,
        tower: tower.getBoundingClientRect().top,
        apartments: apartments.getBoundingClientRect().top,
      })
    }
    return positions
  })
  const [approach, arrival, departure, exit] = samples
  assert(approach.near - arrival.near > 20 && departure.near - exit.near > 20,
    'The check must include the building entering and leaving the viewport')
  for (const current of samples) {
    const scrollDistance = current.scroll - approach.scroll
    assert(Math.abs(current.near - approach.near + scrollDistance) < 1,
      'The near facade must move continuously with the page in both directions')
    for (const landmark of ['tower', 'theatre', 'apartments']) {
      assert(Math.abs((current[landmark] - current.near) - (approach[landmark] - approach.near)) < 1,
        'Scrolling must keep the ' + landmark + ' aligned with the near city facade')
    }
    assert(Math.abs((current.snow - current.near) - (approach.snow - approach.near)) < 1.5,
      'Scrolling must preserve the snow surface position relative to the near facade')
  }
  assert.equal(samples.at(-1).scroll, approach.scroll, 'Reversing the scroll should return to the same city view')
}

async function checkGeography(page, touch) {
  const statuses = ['done', 'progress', 'todo']
  for (const selector of ['[data-tree-star]', '.tree-ornaments', '.tree-gifts']) {
    const offset = await page.locator(selector).first().evaluate(element => {
      const box = element.getBoundingClientRect()
      return box.left + box.width / 2 - window.innerWidth / 2
    })
    assert(Math.abs(offset) <= 1, selector + ' is offset from the viewport center by ' + offset + 'px')
  }
  const zones = page.locator('.tree-zone[data-zone]')
  assert.deepEqual(await zones.evaluateAll(nodes => nodes.map(node => node.dataset.zone)), statuses,
    'The actual world must run from the completed star above the city to the home below')
  const clearance = await zones.first().evaluate(zone => {
    const tip = zone.querySelector('[data-star-face]').getBoundingClientRect()
    const mast = document.querySelector('.masthead').getBoundingClientRect()
    return tip.top - zone.getBoundingClientRect().top - mast.height
  })
  assert(clearance >= 0 && clearance < (touch ? 114 : 55), 'The tree tip should sit just below the navigation')
  assert(await zones.first().locator('.star-foliage .tree-tier').count() >= 2, 'The extended crown needs overlapping branches')
  const jumps = page.locator('[data-tree-jump]')
  assert.deepEqual(await jumps.evaluateAll(nodes => nodes.map(node => node.dataset.treeJump)), statuses)
  const names = ['COMPLETED', 'IN PROGRESS', 'TO DO']
  const landmarks = ['.sky-moon', '.city-panorama', '.room-hearth']
  await page.locator('.city-panorama').evaluate(image => image.decode())
  const colors = new Set()
  let previousBottom = null
  for (const [i, status] of statuses.entries()) {
    const zone = zones.nth(i)
    const world = await zone.boundingBox()
    const scenery = status === 'done' ? page.locator('.outdoor-sky') : zone.locator('.tree-environment')
    assert.equal(await scenery.getAttribute('aria-hidden'), 'true')
    const artwork = await scenery.boundingBox()
    assert(artwork && artwork.width >= world.width - 2 && artwork.height >= world.height - 2,
      status + ' scenery must fill its section')
    assert(await scenery.locator(landmarks[i]).isVisible(), status + ' needs its illustrated landmark')
    if (previousBottom !== null) assert(Math.abs(world.y - previousBottom) <= 2, 'Adjacent environments must meet')
    previousBottom = world.y + world.height
    assert.equal(await zone.getAttribute('aria-labelledby'), 'heading-' + status)
    const heading = zone.locator('h2#heading-' + status)
    const label = await heading.locator('.zone-name').evaluate(node => ({
      text: node.innerText.toUpperCase().replace(/\s+/g, ' '),
      size: parseFloat(getComputedStyle(node).fontSize),
      color: getComputedStyle(node).color,
    }))
    assert.equal(label.text.trim(), names[i], 'Expected the stage title in its own section')
    assert(label.size >= (touch ? 24 : 30), status + ' label must be prominent')
    colors.add(label.color)
    const box = await heading.boundingBox()
    assert(box.x < world.x + world.width * .3 && box.y >= world.y - 1 && box.y + box.height <= previousBottom + 1,
      status + ' label must be on the left, inside the zone')
  }
  assert.equal(colors.size, 3, 'Each stage label needs its own color')
  const crownJoin = await page.evaluate(() => {
    const crown = document.querySelector('.star-foliage .tree-branch-face')
    const lower = [...document.querySelectorAll('#region-progress .tree-branch-face')].at(-1)
    const sheet = lower.closest('svg').getBoundingClientRect()
    const neck = lower.getPointAtLength(0).matrixTransform(lower.getScreenCTM())
    const center = sheet.x + sheet.width / 2
    const halfNeck = Math.abs(neck.x - center)
    const toCrown = crown.getScreenCTM().inverse()
    for (let x = center - halfNeck; x <= center + halfNeck; x++) {
      if (!crown.isPointInFill(new DOMPoint(x, neck.y).matrixTransform(toCrown))) return 'The flat neck is exposed'
    }
    return crown.getBoundingClientRect().width < lower.getBoundingClientRect().width ? null : 'The crown flares wider than the tier below'
  })
  assert.equal(crownJoin, null)
  assert.equal(await page.locator('.tree-region-heading').count(), 0, 'Remove the old tree divider pills')
  for (const selector of [...landmarks, '.room-window']) await checkPaintedLandmark(page, selector)
  await checkSnowAgainstCity(page)
  for (const status of ['todo', 'progress', 'done']) {
    const jump = page.locator('[data-tree-jump="' + status + '"]')
    assert.equal(await jump.getAttribute('aria-controls'), 'region-' + status)
    await jump.click()
    await page.waitForFunction(status => document.querySelector('[data-tree-jump="' + status + '"]').getAttribute('aria-current') === 'location', status)
  }
}

async function checkGarlandEdges(page) {
  const boughs = page.locator('.tree-branch-face')
  assert(await boughs.count() > 0, 'Expected visible boughs')
  const issues = await boughs.evaluateAll(faces => {
    for (const face of faces) {
      const garland = face.closest('.tree-tier').querySelector('.tree-garland')
      const cords = garland?.querySelectorAll('.tree-face-cord')
      if (cords?.length !== 1) return 'Expected one light string per bough'
      const light = cords[0].querySelector('[data-string-bulb]:not([data-bulb-resting]) .tree-light-halo')
      if (!light || !light.getBoundingClientRect().width || Number(getComputedStyle(light).opacity) === 0 ||
        Number(getComputedStyle(light).fillOpacity) === 0) return 'Expected a lit bulb in ' + face.closest('[data-zone]').dataset.zone
      const wire = cords[0].querySelector('.tree-light-wire')
      if (!wire?.getTotalLength()) return 'Missing light wire on a bough'
      if (getComputedStyle(wire.parentElement).clipPath === 'none') return 'Light wire must be clipped to the painted branch'
      const screenToFace = face.getScreenCTM().inverse()
      const toScreen = wire.getScreenCTM()
      const toFace = screenToFace.multiply(toScreen)
      const length = wire.getTotalLength()
      for (const distance of [0, length]) {
        const end = wire.getPointAtLength(distance).matrixTransform(toScreen)
        // A one-pixel ring around either end must straddle the actual paint edge.
        const ring = Array.from({ length: 12 }, (_, i) => {
          const angle = i * Math.PI / 6
          const sample = new DOMPoint(end.x + Math.cos(angle), end.y + Math.sin(angle))
          return face.isPointInFill(sample.matrixTransform(screenToFace))
        })
        if (!ring.includes(true) || !ring.includes(false)) return 'The light wire must reach both branch edges'
      }
      for (let distance = 1; distance < length - 1; distance += 3) {
        const point = wire.getPointAtLength(distance).matrixTransform(toFace)
        if (!face.isPointInFill(point)) return 'Strand crossed the branch edge in ' + wire.closest('[data-zone]').dataset.zone
      }
    }
    return null
  })
  assert.equal(issues, null)
  for (const lamp of await page.locator('.tree-bauble').all()) {
    await center(lamp)
    await lamp.click()
    assert.equal(await lamp.getAttribute('aria-pressed'), 'true', 'The painted bulb must receive the click')
  }
}

async function checkTreeTravel(page, reduced) {
  const scene = page.locator('.scene-scroll')
  const moon = page.locator('.sky-moon')
  const drift = () => moon.evaluate(node => node.style.transform)
  const ambient = page.getByRole('switch', { name: 'Ambient effects' })
  const observeTravel = () => page.evaluate(async () => {
    const viewport = document.querySelector('.scene-scroll')
    const hearth = document.querySelector('#region-todo')
    const mast = document.querySelector('.masthead').getBoundingClientRect()
    if (Math.abs(viewport.getBoundingClientRect().top - mast.top) > 1)
      throw new Error('The scene should scroll beneath the transparent header')
    const target = viewport.scrollTop + hearth.getBoundingClientRect().top - mast.bottom
    const samples = new Set()
    const start = performance.now()
    while (viewport.scrollTop < target - 3 && performance.now() - start < 5000) {
      await new Promise(requestAnimationFrame)
      samples.add(viewport.scrollTop)
    }
    return { count: samples.size, remaining: target - viewport.scrollTop }
  })
  for (const ambientOn of [true, false]) {
    if (!ambientOn) await ambient.click()
    await scene.evaluate(node => { node.scrollTop = 0 })
    const clouds = await scene.evaluate(async viewport => {
      const near = viewport.querySelector('.cloud-near img')
      const far = viewport.querySelector('.cloud-distant img')
      const step = Math.round(viewport.clientHeight / 3)
      const samples = []
      for (const top of [0, step, 0]) {
        viewport.scrollTop = top
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        samples.push([near.getBoundingClientRect().top, far.getBoundingClientRect().top])
      }
      return { samples, step }
    })
    const [start, down, back] = clouds.samples
    const nearTravel = start[0] - down[0], farTravel = start[1] - down[1]
    assert(Math.abs(farTravel) < clouds.step / 4, 'The distant cloud bank must stay framed as the tree scrolls past')
    assert(reduced || !ambientOn ? Math.abs(nearTravel - farTravel) < 1 : nearTravel - farTravel > 3,
      'Near clouds should drift visibly past the distant bank only when parallax is enabled')
    assert(back.every((y, i) => Math.abs(y - start[i]) < 1), 'Reversing the scroll must restore both cloud banks')
    const initial = await drift()
    const travel = observeTravel()
    await page.locator('[data-tree-jump="todo"]').click()
    const result = await travel
    assert(Math.abs(result.remaining) < 4, 'Level navigation should reach the fireplace')
    if (reduced || !ambientOn) assert.equal(await drift(), '', 'Disabled scenery motion keeps the moon still')
    else assert.notEqual(await drift(), initial, 'The moon should drift relative to the tree')
    if (reduced) {
      assert(result.count <= 2, 'Reduced motion should jump directly to the destination')
      continue
    }
    assert(result.count > 3, 'Shortcuts should scroll smoothly with either ambient setting')
    await page.locator('[data-tree-jump="done"]').click()
    await page.waitForFunction(() => document.querySelector('#region-todo').getBoundingClientRect().top > 160)
    await page.mouse.move(280, 340)
    await page.mouse.wheel(0, 84)
    await page.waitForTimeout(100)
    const from = await scene.evaluate(node => node.scrollTop)
    await page.waitForTimeout(160)
    assert.equal(await scene.evaluate(node => node.scrollTop), from, 'Wheel input should take over level navigation')
  }
  await ambient.click()
  await scene.evaluate(node => { node.scrollTop = 0 })
}

async function checkRoomFloor(page, input, touch) {
  const scene = page.locator('.scene-scroll')
  const size = page.viewportSize()
  const room = () => scene.evaluate((viewport, boughSelector) => {
    const rect = selector => viewport.querySelector(selector).getBoundingClientRect()
    const base = rect(boughSelector).bottom
    const trunk = rect('.tree-trunk-face')
    return {
      scroll: viewport.scrollTop, limit: viewport.scrollHeight - viewport.clientHeight,
      floor: rect('.room-floor').top - base, hearth: rect('.room-hearth').bottom - base,
      presents: rect('.tree-gifts').bottom - base, bough: base + viewport.scrollTop,
      trunkTop: trunk.top - base, trunkBottom: trunk.bottom - base,
    }
  }, lowestBoughSelector)
  const origin = await room()
  const aligned = state => {
    for (const key of ['floor', 'hearth', 'presents', 'bough', 'trunkTop', 'trunkBottom', 'limit']) {
      assert(Math.abs(state[key] - origin[key]) <= 1, key + ' moved relative to the tree during ordinary scroll')
    }
  }
  async function scroll(down, slow = false) {
    const sign = down ? 1 : -1
    if (!touch) {
      await page.mouse.wheel(0, sign * (slow ? 55 : size.height))
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      return
    }
    const from = size.height * (down ? .83 : .18)
    const steps = slow ? 7 : 3
    const distance = size.height * (slow ? .17 : .64)
    await input.down({ x: 10, y: from })
    for (let i = 1; i <= steps; i++) {
      await input.move({ x: 10, y: from - sign * distance * i / steps })
    }
    // Stop the finger before lifting so the next tap inspects the gift,
    // including in Chromium where the first tap during a fling brakes it.
    await page.waitForTimeout(150)
    await input.move({ x: 10, y: from - sign * (distance + 1) })
    await input.up()
  }
  await page.mouse.move(10, size.height / 2)
  for (const down of [true, false]) {
    const boundary = down ? origin.limit : 0
    for (let i = 0; i < 16; i++) {
      await scroll(down, i < 3)
      const state = await room()
      aligned(state)
      if (Math.abs(state.scroll - boundary) <= 1) break
    }
    for (let i = 0; i < 3; i++) {
      await scroll(down)
      const state = await room()
      aligned(state)
      assert(Math.abs(state.scroll - boundary) <= 1, 'Scrolling against a boundary should hold it')
    }
    if (!down) continue
    await page.waitForTimeout(350)
    const settled = await room()
    aligned(settled)
    assert(Math.abs(settled.scroll - boundary) <= 1, 'Bottom position should stay settled')
    const contact = await page.locator('.tree-trunk-face').evaluate((wood, boughSelector) => {
      const foliage = document.querySelector(boughSelector)
      const floorNode = document.querySelector('.room-floor')
      const floor = floorNode.getBoundingClientRect()
      const rug = getComputedStyle(floorNode, '::before')
      const rugWidth = parseFloat(rug.width), rugHeight = parseFloat(rug.height)
      const rugCenter = floor.left + floorNode.clientLeft + parseFloat(rug.left)
      const rugTop = floor.top + floorNode.clientTop + parseFloat(rug.top)
      const parcel = document.querySelector('.tree-gift-add').getBoundingClientRect()
      const trunk = wood.getBoundingClientRect()
      const woodMatrix = wood.getScreenCTM().inverse()
      const foliageMatrix = foliage.getScreenCTM().inverse()
      const x = trunk.left + trunk.width / 2
      let meetsFoliage = false, reachesFloor = false, rootY
      for (let y = trunk.top; y <= trunk.bottom; y++) {
        const point = new DOMPoint(x, y)
        if (!wood.isPointInFill(point.matrixTransform(woodMatrix))) continue
        rootY = y
        const insideFoliage = foliage.isPointInFill(point.matrixTransform(foliageMatrix))
        if (insideFoliage) meetsFoliage = true
        if (!insideFoliage && y >= floor.top && y <= floor.bottom) reachesFloor = true
      }
      // The painted cloth in hearth-rug.svg starts at y=5–6 and ends at
      // y=94–95 in its 900 × 108 viewBox. Its rear corners sit at x=109 and 795.
      const onRug = rug.backgroundImage.includes('hearth-rug.svg') &&
        Math.abs(x - rugCenter) <= rugWidth * .37 &&
        rootY >= rugTop + rugHeight * 6 / 108 && rootY <= rugTop + rugHeight * 94 / 108
      const clearOfParcel = x < parcel.left || x > parcel.right || rootY < parcel.top || rootY > parcel.bottom
      return { meetsFoliage, reachesFloor, withinFloor: trunk.bottom <= floor.bottom + 1, onRug, clearOfParcel }
    }, lowestBoughSelector)
    assert(contact.meetsFoliage, 'The wooden trunk should connect to the lowest illustrated branch')
    assert(contact.reachesFloor && contact.withinFloor, 'Exposed wood should reach the room floor')
    assert(contact.onRug, 'The root center should land on the painted rug between its rear edge and fringe')
    assert(contact.clearOfParcel, 'The Add task gift should leave the root contact point visible')
    const gifts = page.getByRole('button', { name: 'Add task', exact: true })
    const cat = await page.locator('.hearth-cat').boundingBox()
    const gift = await gifts.boundingBox()
    const gap = gift.x - (cat.x + cat.width)
    assert(gap >= 0 && gap < 24 && gift.y < cat.y + cat.height && gift.y + gift.height > cat.y,
      'The Add task present should sit alongside the cat with its cushion visible')
    assert(gift.width > cat.width, 'The labeled present should stand out beside the cat')
    assert(await gifts.evaluate(button => {
      const parcels = button.closest('.tree-gifts').getBoundingClientRect()
      const floor = document.querySelector('.room-floor').getBoundingClientRect()
      const hearth = document.querySelector('.room-hearth').getBoundingClientRect()
      const viewport = document.querySelector('.scene-scroll').getBoundingClientRect()
      const details = document.querySelector('.floor-details').getBoundingClientRect()
      const hitArea = button.getBoundingClientRect()
      return parcels.bottom >= floor.top - 1 && parcels.bottom <= floor.bottom + 1 &&
        hearth.bottom >= floor.top &&
        hearth.bottom > viewport.top && hearth.bottom <= details.top &&
        details.top >= floor.top && Math.abs(details.bottom - floor.bottom) <= 1 &&
        Math.abs(floor.bottom - viewport.bottom) <= 1 &&
        hitArea.left >= viewport.left && hitArea.right <= viewport.right &&
        hitArea.top >= viewport.top && hitArea.bottom <= details.top &&
        [...button.children].every(parcel => {
          const r = parcel.getBoundingClientRect()
          return button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height * .7))
        })
    }), 'The wooden floor should reach the viewport edge with room for its controls below the gifts')
    const ambient = page.getByRole('switch', { name: 'Ambient effects' })
    const previous = await ambient.isChecked()
    await input.click(await point(ambient))
    assert.equal(await ambient.isChecked(), !previous)
    await ambient.focus()
    await page.keyboard.press('Space')
    assert.equal(await ambient.isChecked(), previous)
    const clusters = page.locator('.tree-gifts .gift-cluster')
    const newTask = page.getByRole('dialog', { name: 'New task' })
    assert.deepEqual(await clusters.evaluateAll(nodes => nodes.map(node => node.dataset.placement)),
      ['left', 'center', 'right'], 'Decorative gifts should also fill the rug in front of the roots')
    assert.equal(await page.locator('.tree-gifts').getByRole('button').count(), 1)
    for (const cluster of await clusters.all()) {
      const parcels = cluster.locator('.wrapped-gift')
      assert(await parcels.count() >= 3, 'Each group should contain several wrapped parcels')
      assert(await parcels.evaluateAll(nodes => nodes.every(node => !node.closest('button, [role="button"]'))))
      await input.click(await point(parcels.last(), .7))
      assert.equal(await newTask.isVisible(), false, 'A decorative gift must not open the editor')
    }
    await input.click(await point(gifts))
    await newTask.waitFor()
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
  }
}

async function checkInlay(done, expected) {
  await done.evaluate(async region => {
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const shell = region.querySelector('.star-shell')
    const finite = shell.getAnimations({ subtree: true }).filter(animation => animation.effect.getTiming().iterations !== Infinity)
    await Promise.allSettled(finite.map(animation => animation.finished))
  })
  const result = await done.evaluate(region => {
    const face = region.querySelector('[data-star-face]')
    const toFace = face.getScreenCTM().inverse()
    const faceBox = face.getBoundingClientRect()
    const violations = []
    const entries = []
    const occupied = []
    for (const row of region.querySelectorAll('.star-collection .completed-task')) {
      const label = row.querySelector('.completed-task-open span')
      if (row.querySelector('svg, img, .completion-check')) violations.push('Completed entries should contain only their names')
      const id = row.dataset.cardId
      const range = document.createRange()
      range.selectNodeContents(label)
      const buttonBox = label.parentElement.getBoundingClientRect()
      if (buttonBox.width < 43.9) violations.push(id + ' has a narrow pickup area')
      entries.push({ id, title: label.textContent, x: buttonBox.x - faceBox.x, y: buttonBox.y - faceBox.y })
      for (let node = label; node && node !== region; node = node.parentElement) {
        const style = getComputedStyle(node)
        if (['auto', 'scroll'].includes(style.overflowY) || ['auto', 'scroll'].includes(style.overflowX)) {
          violations.push(id + ' has an internally scrollable ancestor')
        }
        if (['hidden', 'collapse'].includes(style.visibility) || Number(style.opacity) === 0 || style.display === 'none') {
          violations.push(id + ' has hidden lettering')
        }
        if (node === row || node === label || node === label.parentElement) {
          if (style.webkitLineClamp !== 'none') violations.push(id + ' clamps the title')
          if (style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.backgroundImage !== 'none') {
            violations.push('Task name has a background')
          }
        }
      }
      const lines = [...range.getClientRects()].filter(r => r.width && r.height)
      if (!lines.length) violations.push(id + ' has no rendered title')
      for (const r of lines) {
        if (r.width < 1 || r.height < 1 || r.left < -1 || r.right > window.innerWidth + 1) {
          violations.push(id + ' is not fully visible using vertical scrolling')
        }
        if (occupied.some(previous => previous.id !== id && r.top < previous.bottom && r.bottom > previous.top
          && Math.max(r.left - previous.right, previous.left - r.right) < 24)) {
          violations.push(id + ' reads into a neighboring title on the same line')
        }
        occupied.push({ id, ...r.toJSON() })
        for (const x of [r.left + .25, (r.left + r.right) / 2, r.right - .25]) {
          for (const y of [r.top + .25, r.bottom - .25]) {
            if (!face.isPointInFill(new DOMPoint(x, y).matrixTransform(toFace))) {
              violations.push(id + ' extends beyond the gold star')
            }
          }
        }
      }
    }
    return { entries, violations: [...new Set(violations)], height: faceBox.height }
  })
  assert.deepEqual(result.violations, [])
  if (expected) {
    assert.deepEqual(Object.fromEntries(result.entries.map(e => [e.id, e.title])),
      Object.fromEntries(expected.map(e => [e.id, e.title])), 'Every whole completed title should be present')
  } else assert(result.entries.length > 0, 'Expected completed names inside the star')
  return result
}

// Measure scenery relative to its own field. The star is free to move the
// entire tree further down the page, but it must never stretch a branch.
function treeGeometry(page) {
  return page.evaluate(boughSelector => {
    const round = n => Math.round(n * 10) / 10
    const fields = [...document.querySelectorAll('.ornament-field')]
    const foliage = document.querySelector('.star-foliage').getBoundingClientRect()
    const bough = document.querySelector(boughSelector).getBoundingClientRect()
    const trunk = document.querySelector('.tree-trunk-face').getBoundingClientRect()
    const gifts = document.querySelector('.tree-gifts').getBoundingClientRect()
    return {
      crownFoliage: [round(foliage.width), round(foliage.height)],
      lowestFoliage: [round(bough.width), round(bough.height), round(bough.bottom - gifts.top)],
      trunk: [round(trunk.width), round(trunk.height), round(trunk.left - gifts.left), round(trunk.top - gifts.top)],
      gifts: [round(gifts.width), round(gifts.height)],
      branches: fields.map(field => {
        const area = field.getBoundingClientRect()
        return [round(area.width), round(area.height), ...[...field.querySelectorAll('.tree-branch-face')].map(path => {
          const r = path.getBoundingClientRect()
          return [round(r.x - area.x), round(r.y - area.y), round(r.width), round(r.height)]
        })]
      }),
    }
  }, lowestBoughSelector)
}

async function verifyPins(page) {
  for (const zone of await page.locator('.tree-region').all()) {
    const ids = await zone.locator('[data-card-id]').evaluateAll(nodes => nodes.map(n => n.dataset.cardId))
    const pins = await zone.locator('.hook-marker').evaluateAll(nodes => nodes.map(n =>
      n.closest('.hanging-task')?.querySelector('[data-card-id]')?.dataset.cardId))
    assert.deepEqual(pins.sort(), ids.sort(), 'Exactly one pin per placed ornament and no unoccupied pins')
    assert.equal(await zone.locator('[data-tree-slot]').count(), 0, 'Free placement must not render a slot grid')
  }
}

async function checkHoveredActions(page) {
  const first = page.locator('[data-card-id="active-1"] .ornament-rest-title')
  const second = page.locator('[data-card-id="active-2"] .ornament-rest-title')
  const firstMenu = page.getByRole('menu', { name: 'Actions for Task 1', exact: true })
  const secondMenu = page.getByRole('menu', { name: 'Actions for Task 2', exact: true })
  await center(first)
  const board = page.locator('.task-board')
  await board.focus()
  await first.hover()
  await firstMenu.waitFor()
  assert(await board.evaluate(node => node === document.activeElement), 'Hovering must leave keyboard focus alone')
  await page.keyboard.press('Escape')
  await firstMenu.waitFor({ state: 'hidden' })

  await page.mouse.move(3, 100)
  await first.hover()
  await firstMenu.waitFor()
  await center(second)
  await second.hover()
  await secondMenu.waitFor()
  assert.equal(await page.getByRole('menu').count(), 1, 'Only the current ornament should show actions')
  const edit = await point(secondMenu.getByRole('menuitem', { name: 'Edit task' }))
  await page.mouse.move(edit.x, edit.y, { steps: 12 })
  assert(await secondMenu.evaluate(menu => menu.matches(':hover')), 'The pointer should reach the menu from the ball')
  await page.mouse.move(3, 100)
  await secondMenu.waitFor({ state: 'hidden' })

  await second.hover()
  await secondMenu.getByRole('menuitem', { name: 'Delete task' }).click()
  const confirm = page.getByRole('dialog', { name: 'Delete task?' })
  await confirm.getByRole('button', { name: 'Keep task' }).click()
  await confirm.waitFor({ state: 'hidden' })
  await second.hover()
  await secondMenu.getByRole('menuitem', { name: 'Move to In Progress' }).click()
  await page.locator('#region-progress [data-card-id="active-2"]').waitFor({ state: 'attached' })
}

async function checkActiveCounts(page, geometry, input, touch) {
  const active = board.tasks.find(t => t.status === 'todo')
  const longTitle = 'Choose the wrapping paper for the winter market and order ' + 'peppermint'.repeat(16)
  for (const [status, count] of [['todo', 0], ['todo', 1], ['todo', 12], ['progress', 50]]) {
    const tasks = Array.from({ length: count }, (_, i) => ({
      ...active, status, id: 'active-' + i, title: i === 0 ? longTitle : 'Task ' + i,
    }))
    const fixture = encodeAccount({ ...board, tasks })
    await page.evaluate(({ key, fixture }) => localStorage.setItem(key, JSON.stringify(fixture)), { key: guestKey, fixture })
    await page.reload()
    await page.locator('#region-todo .ornament-field').waitFor({ state: 'attached' })
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.equal(await page.locator('.tree-region [data-card-id]').count(), count)
    await verifyPins(page)
    assert.deepEqual(await treeGeometry(page), geometry, 'Task count and distribution must not resize or rearrange the tree')
    if (count === 1) {
      const ornament = page.locator('.hanging-task')
      const label = ornament.locator('.ornament-rest-title')
      await center(label)
      await checkInscription(ornament, longTitle)
      const trigger = ornament.getByRole('button', { name: 'Actions for ' + longTitle, exact: true })
      const menu = page.getByRole('menu', { name: 'Actions for ' + longTitle, exact: true })
      const edit = menu.getByRole('menuitem', { name: 'Edit task' })
      await trigger.focus()
      for (const key of ['ArrowDown', 'Enter']) {
        await page.keyboard.press(key)
        await edit.waitFor()
        assert(await edit.evaluate(node => node === document.activeElement))
        await page.keyboard.press('Escape')
        await menu.waitFor({ state: 'hidden' })
        assert(await trigger.evaluate(node => node === document.activeElement))
      }
      await input.click(await point(label))
      await edit.waitFor()
      await input.click(await point(edit))
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      assert.equal(await dialog.getByLabel('Task title').inputValue(), longTitle)
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    }
    if (count === 12) {
      const colors = new Set()
      for (const task of tasks) {
        const ornament = page.locator('[data-card-id="' + task.id + '"]')
        await checkInscription(ornament, task.title)
        const { color } = await paint(ornament)
        colors.add(color)
      }
      const channels = [...colors].map(color => color.match(/\d+/g).map(Number))
      assert.equal(colors.size, 3, 'The tree should use exactly three ball colors')
      assert(channels.some(([r, g, b]) => r > g && r > b && r - g > 60), 'Missing red glass')
      assert(channels.some(([r, g, b]) => b > r && b > g && b - r > 60), 'Missing blue glass')
      assert(channels.some(rgb => Math.min(...rgb) > 220), 'Missing white glass')
      if (!touch) await checkHoveredActions(page)
    }
    if (count === 50) {
      const covered = await page.locator('.tree-region [data-card-id]').evaluateAll(cards => cards.filter(card => {
        const button = card.querySelector('.ornament-open')
        button.scrollIntoView({ block: 'center', behavior: 'instant' })
        const bounds = button.getBoundingClientRect()
        // On a full branch, the glass of another ornament is sometimes
        // visible through a neighbor's transparent margins. It must be grabbable.
        for (let row = 0; row < 25; row++) for (let col = 0; col < 25; col++) {
          const x = bounds.left + bounds.width * (col + .5) / 25
          const y = bounds.top + bounds.height * (row + .5) / 25
          const hit = document.elementFromPoint(x, y)?.closest('.ornament-open, .task-drag-handle')
          if (hit && card.contains(hit)) return false
        }
        return true
      }).map(card => card.dataset.cardId))
      assert.deepEqual(covered, [], 'A crowded tree must keep a pickup surface for each ornament')
    }
  }
}

async function checkStarTip(page, input, touch) {
  const star = page.locator('[data-tree-star]')
  const tip = page.locator('#region-done .star-tip')
  const dismiss = tip.getByRole('button', { name: 'Dismiss star tip', exact: true })
  await dismiss.waitFor()
  assert.equal(await tip.evaluate(note => note.closest('.star-plane') === null), true,
    'The tip should sit outside the star containing completed names')
  await center(star)
  assert(await star.evaluate(button => {
    const box = button.getBoundingClientRect()
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height * .15)
    return button.contains(hit)
  }), 'The gold tip must remain reachable while the directions are open')
  if (touch) {
    await dismiss.scrollIntoViewIfNeeded()
    await input.click(await point(dismiss))
  } else {
    await dismiss.focus()
    await page.keyboard.press('Enter')
  }
  await tip.waitFor({ state: 'hidden' })
  await page.reload()
  await star.waitFor({ state: 'attached' })
  assert.equal(await tip.isVisible(), false, 'The dismissed tip should stay closed after refresh')
}

async function checkCollectionSizes(page, geometry) {
  const done = page.locator('#region-done')
  const template = board.tasks.find(item => item.status === 'done')
  async function show(names) {
    const finished = names.map((title, i) => ({ ...template, id: 'collection-' + i, title }))
    const fixture = encodeAccount({ ...board, tasks: [...board.tasks.filter(item => item.status !== 'done'), ...finished] })
    await page.evaluate(({ key, fixture }) => localStorage.setItem(key, JSON.stringify(fixture)), { key: guestKey, fixture })
    await page.reload()
    await done.locator(finished.length ? '.completed-task-open' : '[data-star-face]').first().waitFor({ state: 'attached' })
    const layout = await checkInlay(done, finished)
    assert.deepEqual(await treeGeometry(page), geometry, 'Sizing the star must not stretch the tree or change its branches')
    return { layout, finished }
  }

  const { layout: empty } = await show([])
  assert.equal(await done.locator('.star-tip').isVisible(), false, 'Emptying the star must not reopen a dismissed tip')
  assert.equal(await done.locator('.star-inscription p:not(.sr-only)').count(), 0, 'An empty star should be free of visible directions')
  const { layout: one } = await show(['Tea'])
  const { layout: twoShort } = await show(['Tea', 'Wrap gifts'])
  const { layout: twoWrapped } = await show([
    'Finish the Christmas shopping for everyone before the weekend and send Grandma the knitted scarf',
    'Invite everyone for hot chocolate and an evening of carols',
  ])
  assert(empty.height > 95 && empty.height < 170, 'The empty star should be a compact and reachable drop target')
  assert(Math.abs(one.height - empty.height) < 1, 'A small name fits in the existing empty star')
  assert(twoShort.height <= empty.height * 1.5, 'Two short names should fit without reserving space for more tasks')
  assert(twoWrapped.height > twoShort.height * 1.25, 'Two wrapped names need more gold than two short names')

  const titles = [
    'Wrap the presents',
    'Deliver the invitations to everyone on the winter reading list',
    'Finalise the guest list and write a personal note to each guest. '.repeat(4).trim(),
    'Snowflake'.repeat(36),
    'Light the tree',
    'Prepare the music',
  ]
  let lastSize = 0
  for (const count of [1, 5, 11, 20, 50]) {
    const { layout, finished } = await show(Array.from({ length: count }, (_, i) => titles[i] ?? 'Winter project ' + i))
    assert(layout.height >= lastSize, 'Adding tasks must not shrink the star')
    lastSize = layout.height
    for (const button of await done.locator('.completed-task-open').all()) {
      assert(await button.evaluate(el => {
        el.scrollIntoView({ block: 'center', behavior: 'instant' })
        const r = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
      }), 'Every name must be reachable by scrolling the page')
    }
    if (count === 50) {
      await page.reload()
      await done.locator('.completed-task-open').first().waitFor({ state: 'attached' })
      await page.evaluate(() => document.fonts.ready)
      const restored = await checkInlay(done, finished)
      assert.deepEqual(restored.entries, layout.entries, 'Restoring the same collection must keep its arrangement')
    }
  }
}

// The gold can grow around the group. Compare title-to-title distances so a
// shared translation is allowed but adding a name cannot shuffle its neighbors.
function checkExistingPositions(before, after) {
  const origin = before.entries[0]
  const updated = new Map(after.entries.map(entry => [entry.id, entry]))
  const newOrigin = updated.get(origin.id)
  for (const entry of before.entries) {
    const current = updated.get(entry.id)
    assert(current && newOrigin && Math.abs(current.x - newOrigin.x - (entry.x - origin.x)) < 1 &&
      Math.abs(current.y - newOrigin.y - (entry.y - origin.y)) < 1,
    'Unrelated completed name shifted when a task was collected: ' + entry.title)
  }
}

async function checkUpperBranch(page, input, card) {
  const id = await card.getAttribute('data-card-id')
  const glass = card.locator('.ornament-glass')
  const crown = page.locator('.star-foliage')
  const storedPins = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)).enchantedBoard.attachments, guestKey)
  const before = await storedPins()
  await center(glass)
  const grip = await point(glass, .62)
  await input.down(grip)
  await input.move({ x: grip.x + 16, y: grip.y })
  const lift = page.locator('[data-drag-overlay]')
  await lift.waitFor()
  await center(crown)
  const destination = await point(crown, .60)
  await input.move(destination)
  await page.waitForFunction(() => document.querySelector('.task-board').dataset.dragRegion === 'progress')
  await input.up()
  await lift.waitFor({ state: 'detached' })
  await page.waitForFunction(({ key, id }) =>
    JSON.parse(localStorage.getItem(key)).enchantedBoard.attachments.some(pin => pin.id === id && pin.status === 'progress' && pin.y < 0),
  { key: guestKey, id })
  const after = await storedPins()
  assert.deepEqual(after.filter(pin => pin.id !== id), before.filter(pin => pin.id !== id))
  await page.reload()
  await card.waitFor({ state: 'attached' })
  await page.waitForFunction(id => {
    const pin = document.getElementById('task-handle-' + id).closest('li').querySelector('.hook-marker').getBoundingClientRect()
    return [...document.querySelectorAll('.star-foliage .tree-branch-face')].some(face =>
      face.isPointInFill(new DOMPoint(pin.x, pin.y).matrixTransform(face.getScreenCTM().inverse())))
  }, id)
  assert.deepEqual(await storedPins(), after)
}

async function checkReposition(page, input, card) {
  const id = await card.getAttribute('data-card-id')
  const field = page.locator('#region-progress .ornament-field')
  const pin = card.locator('xpath=ancestor::li[1]').locator('.hook-marker')
  const positions = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)).enchantedBoard.attachments, guestKey)
  const localPin = () => pin.evaluate(marker => {
    const field = marker.closest('.ornament-field')
    const r = field.getBoundingClientRect()
    const b = marker.getBoundingClientRect()
    const x = b.x + b.width / 2, y = b.y + b.height / 2
    // The pin is an eight-pixel circle. Polygon projection can put its
    // center on the antialiased edge of the SVG's curved silhouette.
    const onBranch = [...field.querySelectorAll('.tree-branch-face')].some(path => {
      const inverse = path.getScreenCTM().inverse()
      return [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]].some(([dx, dy]) =>
        path.isPointInFill(new DOMPoint(x + dx, y + dy).matrixTransform(inverse)))
    })
    return { x: (x - r.x) / r.width, y: (y - r.y) / r.height, onBranch }
  })
  const old = await positions()
  const original = await localPin()
  assert(original.onBranch, 'A drop in the sky must land on the painted tree')
  const surface = card.locator('.ornament-glass')
  await center(surface)
  const grip = await point(surface, .62)
  await input.down(grip)
  await input.move({ x: grip.x + 13, y: grip.y - 4 })
  await page.locator('[data-drag-overlay]').waitFor()
  await center(field)
  const rect = await field.boundingBox()
  const destination = { x: rect.x + rect.width * .61, y: rect.y + rect.height * .59 }
  await input.move(destination)
  await input.up()
  await page.locator('[data-drag-overlay]').waitFor({ state: 'detached' })
  await page.waitForFunction(({ key, id, original }) => {
    const point = JSON.parse(localStorage.getItem(key)).enchantedBoard.attachments.find(p => p.id === id)
    return point && (Math.abs(point.x - original.x) > .04 || Math.abs(point.y - original.y) > .04)
  }, { key: guestKey, id, original })
  const saved = await positions()
  const position = saved.find(p => p.id === id)
  assert(position.x >= 0 && position.x <= 1 && position.y >= 0 && position.y <= 1, 'Expected normalized position')
  assert.equal(position.status, 'progress')
  const others = list => list.filter(p => p.id !== id).sort((a, b) => a.id.localeCompare(b.id))
  assert.deepEqual(others(saved), others(old), 'Positioning a task must leave all other placements alone')
  const moved = await localPin()
  assert(moved.onBranch, 'Moved pin must remain on foliage')
  assert(Math.hypot(moved.x - original.x, moved.y - original.y) > .05, 'Same-section drop should reposition the ornament')
  await page.reload()
  await card.waitFor({ state: 'attached' })
  const restored = await localPin()
  assert(Math.hypot(moved.x - restored.x, moved.y - restored.y) < .003, 'Pin returned to a different spot on refresh')
  assert.deepEqual(await positions(), saved)
}

async function check(browser, url, touch) {
  const context = await browser.newContext({
    hasTouch: touch, isMobile: touch, reducedMotion: touch ? 'reduce' : 'no-preference',
    viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
  })
  try {
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(({ key, fixture }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, fixture)
    }, { key: guestKey, fixture: JSON.stringify(encodeAccount(board)) })
    await page.goto(url)
    const source = page.locator('#region-todo [data-card-id="' + task.id + '"]')
    const reopened = page.locator('#region-progress [data-card-id="' + task.id + '"]')
    const done = page.locator('#region-done')
    const collected = done.locator('[data-card-id="' + task.id + '"]')
    const star = page.locator('[data-tree-star]')
    const rain = page.locator('.candy-cane-rain')
    const overlay = page.locator('[data-drag-overlay]')
    const input = await pointer(page, touch)
    await source.waitFor()
    await checkStarTip(page, input, touch)
    const originalStar = await checkInlay(done)
    await checkTreeTravel(page, touch)
    await checkRoomFloor(page, input, touch)
    await checkGeography(page, touch)
    await checkGarlandEdges(page)
    await verifyPins(page)
    const geometry = await treeGeometry(page)
    assert.equal(geometry.branches.length, 2, 'A single permanent field per active region')
    const stored = () => page.evaluate(key => localStorage.getItem(key), guestKey)
    const initial = await stored()
    assert.equal(await done.locator('[data-card-id]').count(), board.tasks.filter(task => task.status === 'done').length)
    assert.equal(await page.locator('[data-tree-page], .region-pager').count(), 0)
    assert.equal(await rain.count(), 0)

    async function start(surface, fraction = .5) {
      await source.locator('.task-ornament').evaluate(el =>
        Promise.allSettled(el.getAnimations().map(animation => animation.finished)))
      await center(surface)
      const start = await point(surface, fraction)
      assert(await surface.evaluate((element, p) => element.contains(document.elementFromPoint(p.x, p.y)), start),
        'The pickup point must hit the intended lettering or exposed glass')
      await input.down(start)
      await input.move({ x: start.x + 18, y: start.y + 2 })
      await overlay.waitFor()
      assert.equal(await overlay.count(), 1)
      assert.equal(await page.getByRole('menu').count(), 0, 'Dragging an ornament should dismiss its actions')
      assert.deepEqual(await paint(overlay.locator('.ornament-glass')), originalPaint)
      await checkInscription(overlay, task.title)
      assert.equal(await source.locator('.task-ornament').isVisible(), false)
      const marker = source.locator('xpath=ancestor::li[1]').locator('.hook-marker')
      assert(await marker.evaluate(el => getComputedStyle(el).visibility === 'hidden'),
        'Lifting the ornament must remove its pin from the branch')
      assert.equal(await overlay.locator('.hook-marker').count(), 0)
    }

    const glass = source.locator('.ornament-glass')
    const originalPaint = await paint(glass)
    const glasses = await page.locator('.hanging-task .ornament-glass').all()
    const appearances = await Promise.all(glasses.map(paint))
    assert(appearances.every(ball => ball.silhouette === originalPaint.silhouette && /^rgb\(/.test(ball.color)),
      'Every task should have the same round silhouette and a solid fill')
    assert(new Set(appearances.map(ball => ball.color)).size > 1, 'The board should retain its different ornament colors')
    await checkInscription(source, task.title)
    await center(glass)
    await input.click(await point(glass, .62))
    const editTask = page.getByRole('menu', { name: 'Actions for ' + task.title, exact: true })
      .getByRole('menuitem', { name: 'Edit task' })
    await editTask.waitFor()
    await input.click(await point(editTask))
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    assert.equal(await dialog.getByLabel('Task title').inputValue(), task.title)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })

    // Hover alone, leaving the star, and an invalid release must never save a completion.
    await start(glass.locator('.ornament-ball'), .88)
    await center(star)
    await input.move(await point(star))
    await star.locator(':scope[data-hover="true"]').waitFor()
    assert.equal(await stored(), initial)
    assert.equal(await rain.isVisible(), false)
    const sky = await star.evaluate(element => {
      const rect = element.getBoundingClientRect()
      return { x: rect.left + rect.width * .12, y: rect.top + rect.height * .12 }
    })
    // This is inside the star's layout box, in the sky between its points.
    await input.move(sky)
    await star.locator(':scope[data-hover="true"]').waitFor({ state: 'hidden' })
    await input.up()
    await overlay.waitFor({ state: 'detached' })
    assert.equal(await stored(), initial)
    assert.equal(await rain.isVisible(), false)

    await start(source.locator('.ornament-rest-title'))
    // A single physical gesture, all the way from the base to the star. Test
    // the fixed masthead and the lower viewport edge without visiting a shortcut.
    const size = page.viewportSize()
    const topEdge = { x: 6, y: 4 }
    const lowerEdge = { x: size.width - 23, y: size.height - 4 }
    const scrollTop = () => page.locator('.scene-scroll').evaluate(n => n.scrollTop)
    const startScroll = await scrollTop()
    await input.move(topEdge)
    await page.waitForFunction(previous => document.querySelector('.scene-scroll').scrollTop < previous - 110, startScroll)
    await input.move(lowerEdge)
    await page.waitForFunction(() => {
      const scene = document.querySelector('.scene-scroll')
      return scene.scrollHeight - scene.clientHeight - scene.scrollTop <= 1
    }, undefined, { timeout: 7000 })
    const atBase = await scrollTop()
    await page.waitForTimeout(120)
    assert.equal(await scrollTop(), atBase, 'Holding the ornament at the bottom should keep the base stable')
    const mid = { x: Math.round(size.width * .57), y: Math.round(size.height * .46) }
    await input.move(mid)
    await page.waitForTimeout(80)
    assert.equal(await overlay.count(), 1, 'Rapid reversal across two zones must not cancel pointer capture')
    if (!touch) {
      const before = await scrollTop()
      const held = await overlay.boundingBox()
      await page.mouse.wheel(0, -210)
      await page.waitForFunction(previous => document.querySelector('.scene-scroll').scrollTop <= previous - 160, before)
      const after = await overlay.boundingBox()
      assert(Math.abs(held.y - after.y) <= 1 && Math.abs(held.x - after.x) <= 1, 'Wheel must not detach the held glass')
    }
    await input.move(topEdge)
    await page.waitForFunction(() => document.querySelector('.scene-scroll').scrollTop < 2, undefined, { timeout: 7000 })
    assert.equal(await stored(), initial)
    // Center a tall star. A compact star is already in reach at the top scroll limit.
    await input.move(await point(page.locator('[data-tree-jump="done"]')))
    await page.waitForFunction(() => {
      const scene = document.querySelector('.scene-scroll')
      const rect = document.querySelector('[data-star-face]').getBoundingClientRect()
      const top = scene.getBoundingClientRect().top
      const mast = parseFloat(getComputedStyle(scene).scrollPaddingTop)
      const offset = rect.top + rect.height / 2 - top - (scene.clientHeight + mast) / 2
      return Math.abs(offset) < 3 || (scene.scrollTop < 2 && offset < 0 && rect.top >= top + mast)
    })
    assert.equal(await stored(), initial)
    // Filled lettering is part of the star's drop surface during a drag.
    await input.move(await point(done.locator('.completed-task-open span').first()))
    await star.locator(':scope[data-hover="true"]').waitFor()
    await input.up()
    await overlay.waitFor({ state: 'detached' })
    await collected.waitFor({ state: 'attached' })
    const enlarged = await checkInlay(done)
    assert(enlarged.height >= originalStar.height, 'Collecting a name should maintain or increase the available space')
    checkExistingPositions(originalStar, enlarged)
    assert.equal(await collected.locator('.completed-task-open').innerText(), task.title)
    assert.equal(await collected.locator('svg, img').count(), 0)
    await page.waitForFunction(({ key, id }) =>
      JSON.parse(localStorage.getItem(key)).enchantedBoard.tasks.find(task => task.id === id)?.status === 'done',
    { key: guestKey, id: task.id })
    if (touch) assert.equal(await rain.isVisible(), false, 'Reduced motion should suppress falling candy')
    else {
      await rain.waitFor()
      await rain.waitFor({ state: 'detached', timeout: 8000 })
    }

    await page.reload()
    await collected.waitFor({ state: 'attached' })
    assert.equal(await source.count(), 0)
    assert.equal(await rain.count(), 0, 'Hydrating an already completed task must not celebrate again')
    const name = collected.locator('.completed-task-open')
    await name.scrollIntoViewIfNeeded()
    await input.click(await point(name))
    await dialog.waitFor()
    assert.equal(await dialog.getByLabel('Task title').inputValue(), task.title)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    const completeRecord = await stored()
    async function liftName() {
      await center(name)
      const p = await point(name)
      await input.down(p)
      const held = { x: p.x + 14, y: p.y + 4 }
      await input.move(held)
      await overlay.waitFor()
      assert.equal(await overlay.count(), 1)
      const lifted = overlay.locator('.ornament-glass')
      assert.deepEqual(await paint(lifted), originalPaint, 'The name must become the original painted glass')
      const box = await lifted.boundingBox()
      assert(held.x >= box.x && held.x <= box.x + box.width && held.y >= box.y && held.y <= box.y + box.height,
        'The glass must appear at the pointer immediately on pickup')
      assert.equal(await stored(), completeRecord, 'Pickup must not mutate the board')
    }
    // Escape, release in the sky and release back on the star must keep the original inlay.
    const beforeCancel = await checkInlay(done)
    for (const cancel of ['escape', 'sky', 'star']) {
      await liftName()
      if (cancel === 'escape') await page.keyboard.press('Escape')
      else await input.move(cancel === 'star' ? await point(star) : await point(page.locator('.wordmark')))
      await input.up()
      await overlay.waitFor({ state: 'detached' })
      assert.deepEqual((await checkInlay(done)).entries, beforeCancel.entries)
      assert.equal(await stored(), completeRecord)
    }
    await liftName()
    // Reach the city with edge scrolling, then release in its sky, clear of
    // the tree silhouette. This must move the task to nearby painted foliage.
    await input.move(lowerEdge)
    const field = page.locator('#region-progress .ornament-field')
    await page.waitForFunction(() => {
      const r = document.querySelector('#region-progress .ornament-field').getBoundingClientRect()
      return r.top + r.height * .5 < innerHeight * .73
    })
    const fieldRect = await field.boundingBox()
    const landscape = { x: 3, y: Math.max(100, Math.round(fieldRect.y + fieldRect.height * .5)) }
    assert(await field.evaluate((el, p) => ![...el.querySelectorAll('.tree-branch-face')].some(path =>
      path.isPointInFill(new DOMPoint(p.x, p.y).matrixTransform(path.getScreenCTM().inverse()))), landscape))
    await input.move(landscape)
    await page.waitForFunction(() => document.querySelector('.task-board').dataset.dragRegion === 'progress')
    await input.up()
    await reopened.waitFor()
    assert.equal(await collected.count(), 0)
    const reduced = await checkInlay(done)
    assert(reduced.height <= beforeCancel.height, 'Reopening a task should maintain or reduce the space used by the star')
    const recovered = JSON.parse(await stored()).enchantedBoard.tasks.find(item => item.id === task.id)
    assert.deepEqual(recovered, { ...task, status: 'progress' }, 'Moving out must preserve identity and all task metadata')
    assert.deepEqual(await paint(reopened.locator('.ornament-glass')), originalPaint)
    await verifyPins(page)
    await checkReposition(page, input, reopened)
    await checkUpperBranch(page, input, reopened)
    assert.equal(await collected.count(), 0)
    await checkCollectionSizes(page, geometry)
    await checkActiveCounts(page, geometry, input, touch)
    assert.deepEqual(errors, [])
    console.log('Passed ' + (touch ? 'touch / reduced motion' : 'mouse / normal motion') +
      ' fixed tree, continuous two-way edge scrolling, free drops, placed pins, cancellation, 1–50 full titles and persistence')
  } finally {
    await context.close()
  }
}

const server = await createServer({
  mode: 'guest', configLoader: 'runner', cacheDir: 'node_modules/.vite-drag-check',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false },
})
try {
  await server.listen()
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL })
  try {
    const url = 'http://127.0.0.1:' + server.httpServer.address().port
    await check(browser, url, false)
    await check(browser, url, true)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
