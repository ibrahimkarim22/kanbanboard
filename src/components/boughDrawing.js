export const tones = ['yellow', 'red', 'orange', 'mint', 'yellow', 'pink', 'blue', 'yellow']

// Control points for loose strands tucked through the inside of the foliage.
// Each one crosses only part of a tier before slipping behind another bough.
const innerDrapes = [
  [[-.08, .52], [.16, .89], [.42, .47], [.67, -.06]],
  [[.25, -.03], [.49, .47], [.63, .71], [1.08, .38]],
  [[-.06, .32], [.26, .72], [.64, .55], [.89, .03]],
  [[.32, -.02], [.34, .60], [.78, .63], [1.09, .27]],
]
const crownDrape = [[.05, .50], [.26, .71], [.54, .43], [.62, .12]]

function innerStrand({ x, y, width, height }, crown, variation, unit) {
  const [a, b, c, d] = crown ? crownDrape : innerDrapes[variation % innerDrapes.length]
  const at = t => {
    const s = 1 - t
    const value = i => s ** 3 * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t ** 3 * d[i]
    return { x: x + width * value(0), y: y + height * value(1) }
  }
  const vertex = p => (x + width * p[0]).toFixed(2) + ' ' + (y + height * p[1]).toFixed(2)
  const wire = 'M' + vertex(a) + ' C' + vertex(b) + ' ' + vertex(c) + ' ' + vertex(d)
  const count = Math.max(7, Math.min(31, Math.round((d[0] - a[0]) * width / (unit * 24))))
  const lights = Array.from({ length: count }, (_, i) => {
    const t = (i + .55 + .17 * Math.sin(variation + i * 1.7)) / count
    const size = (.77 + .14 * Math.cos(i * 2.5 + variation)) * (.55 + .45 * Math.sin(t * Math.PI))
    return { ...at(t), size, glint: (i + variation * 3) % 9 === 1 }
  })
  return { wire, lights }
}

// A layer has a variable neck so neighboring sheets overlap as the tree widens.
// The asymmetric lower edge and the lifted corners give each bough a cut-paper lip.
export function paperShape(neck) {
  const left = 500 * (1 - neck)
  const right = 1000 - left
  return 'M' + left + ' -3 Q' + (left * .87) + ' 58 ' + (left * .56) + ' 114'
    + ' Q' + (left * .33) + ' 155 ' + (left * .21) + ' 151 Q' + (left * .18) + ' 154 ' + (left * .21) + ' 160'
    + ' Q' + (left * .24) + ' 169 ' + (left * .30) + ' 165 Q' + (left * .13) + ' 204 14 203'
    + ' Q2 200 6 212 Q16 236 53 243 Q49 250 39 254 Q31 260 42 264'
    + ' C72 275 114 267 141 247 Q131 271 143 274 Q179 282 220 258'
    + ' Q207 284 222 285 Q262 291 308 260 Q303 279 318 282 Q348 288 377 269'
    + ' Q382 291 400 294 Q439 299 468 273 Q478 293 493 297 Q516 302 532 281'
    + ' Q551 299 571 292 Q595 287 610 265 Q626 287 649 282 Q669 278 675 265'
    + ' Q713 288 752 280 Q760 277 747 260 Q799 282 829 264 Q836 260 826 247'
    + ' Q863 270 909 266 Q926 263 906 249 Q950 254 981 232 Q1001 218 995 208'
    + ' Q991 205 986 208 Q971 215 947 209 Q958 204 962 195 Q966 187 955 190'
    + ' Q' + (1000 - left * .16) + ' 201 ' + (1000 - left * .32) + ' 158'
    + ' Q' + (1000 - left * .24) + ' 168 ' + (1000 - left * .21) + ' 158'
    + ' Q' + (1000 - left * .20) + ' 154 ' + (1000 - left * .24) + ' 153'
    + ' Q' + (1000 - left * .48) + ' 137 ' + (1000 - left * .66) + ' 99 Q' + (right + 16) + ' 44 ' + right + ' -3Z'
}

export function boughLayers({ width, height, start, end, order, markerHeight }) {
  const count = order === 0 ? 1 : Math.min(19, Math.max(2, Math.ceil(height / 260)))
  const row = height / count
  const overlap = Math.min(88, Math.max(44, row * .45))
  const layers = Array.from({ length: count }, (_, index) => {
    const first = index === 0 && order === 0
    // Join the first active sheet near the widest part of the short crown.
    // Starting it higher exposes the square edge of the paper behind the star.
    const underCrown = order === 1 && index === 0
    const underMarker = markerHeight > 0 && index === 0
    const top = first || underMarker ? 0 : row * index - (underCrown ? Math.min(25, overlap) : overlap)
    const bottom = row * (index + 1) + (order === 2 && index === count - 1 ? -1 : 15)
    const reach = start + (end - start) * (index + 1) / count
    // Only the narrow center of the next branch reaches into the mobile
    // label band. Its shoulders open below the skyline and the fireplace.
    const neck = first ? 0 : underMarker ? .13 : (start + (end - start) * index / count) * .77 / reach
    return { x: width / 2 - reach, y: top, width: reach * 2, height: bottom - top, neck, layer: order * 2 + index }
  })
  return layers
}

// Each tie is [across, down, sag to the next tie], in fractions of one bough.
// High interior ties take the continuous cord behind the paper tier above it.
const crownCord = [[-.05, .72, .17], [.64, .49, .10], [1.05, .34]]
const cityCords = [
  [[-.06, .32, .18], [1.04, .69]],
  [[-.04, .68, .23], [.56, .10, .21], [1.04, .54]],
  [[-.05, .73, .08], [1.05, .36]],
  [[-.04, .25, .26], [.72, .56, .11], [1.04, .75]],
  [[-.04, .43, .33], [1.04, .33]],
  [[-.04, .65, .06], [.39, .48, .19], [1.04, .61]],
]
const roomCords = [
  [[-.04, .45, .28], [.38, .50, .21], [1.04, .26]],
  [[-.05, .24, .12], [1.06, .78]],
  [[-.04, .73, .19], [.67, .09, .24], [1.04, .57]],
  [[-.07, .31, .31], [1.04, .41]],
  [[-.04, .76, .07], [1.06, .42]],
  [[-.04, .48, .15], [.30, .35, .20], [1.05, .74]],
]

// Two shorter lengths emerge from under the foliage, cross a face strand
// and turn back over an outer edge. They sit one layer deeper than the braid.
const cityReturn = [[.18, -.06, .09], [1.04, .73]]
const roomReturn = [[-.05, .72, .09], [.82, -.02]]

function hangCord(sheet, ties, variation, unit, fine = false) {
  const { x, y, width, height } = sheet
  const start = ties[0][0], end = ties.at(-1)[0]
  let wire = 'M' + (x + width * start) + ' ' + (y + height * ties[0][1])
  const spans = ties.slice(1).map(([right, rightY], i) => {
    const [left, leftY, sag] = ties[i]
    const midX = x + width * (left + right) / 2
    const controlY = y + height * ((leftY + rightY) / 2 + 2 * sag)
    wire += ' Q' + midX + ' ' + controlY + ' ' + (x + width * right) + ' ' + (y + height * rightY)
    return { left, leftY, right, rightY, sag }
  })
  // Evaluate the very same quadratic at each bulb's slightly uneven spacing.
  const point = t => {
    const across = start + (end - start) * t
    const span = spans.find(s => across <= s.right) ?? spans.at(-1)
    const u = (across - span.left) / (span.right - span.left)
    const down = span.leftY * (1 - u) + u * span.rightY + 4 * span.sag * u * (1 - u)
    return { x: x + width * across, y: y + height * down }
  }
  const spacing = fine ? 82 : 56 + 6 * Math.sin(variation * 2.3)
  const count = Math.max(4, Math.min(24, Math.round((end - start) * width / (unit * spacing))))
  const lights = Array.from({ length: count }, (_, i) => {
    const t = (i + .49 + .20 * Math.sin(i * 1.91 + variation * 2.7)) / count
    const tone = i + variation * 3 + (i % 7 === 2 ? 2 : 0)
    return { ...point(t), t, color: tones[tone % tones.length], angle: 17 * Math.sin(i * 1.39 + variation) }
  })
  const fairy = fine ? [] : lights.slice(1).map((lamp, i) =>
    point(lights[i].t + (lamp.t - lights[i].t) * (.52 + .12 * Math.sin(variation + i * 1.74))))
  const hitches = ties.slice(1, -1).map(([across, down]) => ({ x: x + width * across, y: y + height * down }))
  const gauge = fine ? .67 : .91 + .17 * Math.cos(variation * 2.1)
  return { wire, point, lights, fairy, hitches, gauge }
}

export function dressBough(sheet, index, region, unit) {
  const crown = region.order === 0
  const variation = index + region.order * 3
  const routes = region.order === 1 ? cityCords : roomCords
  const front = hangCord(sheet, crown ? crownCord : routes[index % routes.length], variation, unit)
  let crossing
  if (region.order === 1 && index === 2) crossing = hangCord(sheet, cityReturn, variation + 7, unit, true)
  if (region.order === 2 && index === 1) crossing = hangCord(sheet, roomReturn, variation + 9, unit, true)
  const edge = [.68, .18, .91][region.order]
  const interactive = Math.round((front.lights.length - 1) * edge)
  return { front, crossing, interactive, variation, inner: innerStrand(sheet, crown, variation, unit) }
}
