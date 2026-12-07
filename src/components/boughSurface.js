// Each hem runs from left to right in a 1000 by 306 viewBox. The left,
// front and right curves meet at branch notches. Each group of four numbers
// gives a quadratic control point followed by its endpoint.
const profiles = {
  crown: {
    // Each shade starts at the hem and climbs only where a spray turns under.
    underside: `M-12 221 Q78 258 181 237 Q159 256 129 266
      Q259 258 329 213 Q321 242 293 263 Q373 249 402 214
      Q429 254 483 276 Q521 245 544 202 Q538 235 529 252
      Q608 269 662 251 Q625 232 610 203 Q727 244 820 220
      Q765 195 744 147 Q860 222 1012 177 V320 H-12Z`,
    left: [
      [95, 286, 187, 257], [179, 270, 159, 281], [223, 282, 300, 255],
    ],
    front: [
      [294, 270, 277, 282], [343, 284, 410, 248], [432, 276, 486, 300],
      [518, 281, 535, 244], [577, 279, 654, 281], [635, 259, 627, 237],
    ],
    right: [
      [750, 273, 819, 249], [790, 238, 779, 222], [835, 250, 908, 249],
    ],
    seam: 'M535 244 Q544 224 543 204',
  },
  sweep: {
    underside: `M-12 223 Q67 251 150 244 Q125 260 102 265
      C204 260 287 224 345 180 Q335 216 306 243
      Q336 269 380 282 Q440 261 481 217 Q471 243 471 257
      Q520 279 590 271 Q632 267 650 253 Q609 227 588 185
      C663 222 737 244 843 236 Q802 213 781 185
      Q890 231 1012 198 V320 H-12Z`,
    left: [
      [117, 292, 232, 250], [229, 264, 201, 273], [265, 273, 318, 230],
    ],
    front: [
      [327, 276, 379, 300],
      [426, 287, 473, 253], [482, 278, 492, 293], [568, 290, 609, 257],
      [647, 282, 716, 279], [700, 264, 704, 245],
    ],
    right: [
      [787, 278, 883, 264],
      [859, 250, 850, 236], [878, 248, 908, 249],
    ],
    seam: 'M318 230 Q350 204 362 171',
  },
  pendant: {
    underside: `M-12 224 Q101 264 212 246 Q184 265 156 271
      C252 270 337 221 369 161 Q389 221 445 254
      Q443 240 449 226 Q480 261 530 280 Q577 264 614 205
      Q609 229 601 244 C684 270 790 259 842 238
      Q801 228 783 202 Q902 241 1012 191 V320 H-12Z`,
    left: [
      [119, 288, 235, 260], [223, 276, 199, 283],
      [290, 290, 396, 232],
    ],
    front: [
      [413, 267, 456, 278],
      [452, 265, 456, 253], [481, 281, 532, 300], [570, 287, 594, 248],
    ],
    right: [
      [646, 280, 730, 279], [711, 265, 698, 243], [794, 273, 854, 248],
      [839, 239, 825, 229], [865, 249, 908, 249],
    ],
    seam: 'M396 232 Q386 212 383 198 M594 248 Q611 220 612 186',
  },
  wing: {
    underside: `M-12 219 Q85 248 190 217 Q164 240 131 252
      C233 245 311 209 357 168 Q336 211 307 234 Q379 223 424 197
      Q418 224 403 242 Q443 265 476 281 Q522 257 554 219
      Q556 240 551 253 Q622 278 678 257 Q694 227 684 169
      Q769 237 910 239 Q872 215 849 188 Q949 226 1012 199 V320 H-12Z`,
    left: [
      [76, 281, 164, 254], [151, 268, 118, 275], [171, 271, 252, 234],
      [244, 251, 226, 267],
    ],
    front: [
      [332, 288, 433, 239], [436, 276, 463, 300],
      [521, 286, 554, 248], [610, 285, 677, 290], [689, 271, 697, 226],
    ],
    right: [
      [766, 267, 936, 258], [902, 247, 885, 229], [897, 242, 908, 249],
    ],
  },
}

// The front edges vary independently of the shoulders and side tips.
const lowShelf = {
  ...profiles.sweep,
  front: [
    [348, 273, 419, 285], [410, 275, 412, 262], [469, 283, 551, 276],
    [532, 269, 526, 256], [604, 284, 697, 278], [680, 271, 674, 258], [694, 258, 704, 245],
  ],
}

const fork = {
  ...profiles.wing,
  front: [
    [290, 273, 335, 267], [339, 281, 316, 294], [405, 281, 463, 251],
    [457, 267, 443, 278], [521, 278, 575, 245], [596, 281, 661, 294], [685, 260, 697, 226],
  ],
}

const sideSweep = {
  ...profiles.pendant,
  front: [
    [438, 273, 537, 289], [516, 279, 506, 261],
    [554, 283, 633, 272], [608, 260, 594, 248],
  ],
  seam: 'M396 232 Q389 220 383 198',
}

const fan = {
  ...profiles.wing,
  front: [
    [302, 276, 382, 245], [366, 264, 342, 277], [437, 280, 511, 247],
    [554, 266, 598, 262], [588, 249, 587, 237], [636, 258, 680, 271], [692, 252, 697, 226],
  ],
}

const longTip = {
  ...profiles.sweep,
  front: [
    [338, 260, 390, 270], [379, 252, 381, 234], [440, 271, 521, 273],
    [505, 256, 502, 239], [569, 276, 691, 298], [663, 270, 660, 239], [684, 248, 704, 245],
  ],
}

const roundSpray = {
  ...profiles.pendant,
  front: [
    [398, 260, 424, 280], [458, 283, 487, 253],
    [511, 269, 549, 267], [579, 265, 594, 248],
  ],
  seam: 'M594 248 Q606 232 612 211',
}

const cityBoughs = [lowShelf, profiles.pendant, fork, profiles.sweep, sideSweep, profiles.wing]
const roomBoughs = [fan, longTip, roundSpray, fork, profiles.sweep, sideSweep]
const crownBoughs = [profiles.crown, sideSweep, profiles.wing, lowShelf]

export function boughProfile(order, index) {
  const sequence = [crownBoughs, cityBoughs, roomBoughs][order]
  return sequence[index % sequence.length]
}

// Lower edge of the inked tier, from one lifted tip to the other.
function boughFringe(profile) {
  return [[5, 212], [11, 235, 53, 245], [45, 254, 27, 259],
    ...profile.left, ...profile.front, ...profile.right,
    [953, 259, 987, 235], [982, 235, 978, 235], [1000, 226, 997, 204]]
}

function outline(neck, profile) {
  const l = 500 * (1 - neck)
  const r = 1000 - l
  const [fringeStart, ...fringe] = boughFringe(profile)
  return [[l, -3], [l * .87, 58, l * .56, 114], [l * .33, 155, l * .18, 150],
    [l * .20, 174, l * .30, 166], [l * .13, 205, 5, 201],
    [4, 207, ...fringeStart], ...fringe,
    [976, 216, 947, 209], [963, 203, 967, 186],
    [1000 - l * .16, 201, 1000 - l * .32, 158], [1000 - l * .20, 172, 1000 - l * .18, 153],
    [1000 - l * .45, 139, 1000 - l * .66, 99],
    [r + 16, 44, r, -3]]
}

// The horizontal closure across the neck belongs to the fill and drop area.
// Only the two shoulders and the fringe are visible edges to ink.
export function boughContour(neck, profile) {
  return outline(neck, profile).map((p, i) => (i === 0 ? 'M' : 'Q') + p.join(' ')).join(' ')
}

// Flatten the curves once per sheet. Only edges in the query's horizontal
// band can cross the ray, including both sides of a raised tip or notch.
function surfaceTest(sheet) {
  const [origin, ...curves] = outline(sheet.neck, sheet.profile)
  const bands = Array.from({ length: 32 }, () => [])
  let [x, y] = origin
  for (const curve of curves) {
    const ax = x, ay = y
    const [cx, cy, bx, by] = curve
    for (let i = 1; i <= 24; i++) {
      const t = i / 24, s = 1 - t
      const nx = s * s * ax + 2 * s * t * cx + t * t * bx
      const ny = s * s * ay + 2 * s * t * cy + t * t * by
      const edge = [x, y, nx, ny]
      for (let band = Math.floor((Math.min(y, ny) + 4) / 10); band <= Math.floor((Math.max(y, ny) + 4) / 10); band++) {
        bands[band].push(edge)
      }
      x = nx
      y = ny
    }
  }
  // The closing segment is horizontal so it never crosses a horizontal ray.
  return (px, py) => {
    let qx = (px - sheet.x) * 1000 / sheet.width
    if (sheet.flipped) qx = 1000 - qx
    const qy = (py - sheet.y) * 306 / sheet.height
    const band = bands[Math.floor((qy + 4) / 10)]
    if (!band) return false
    let inside = false
    for (const [x1, y1, x2, y2] of band) {
      if ((y1 > qy) !== (y2 > qy) && qx < x1 + (x2 - x1) * (qy - y1) / (y2 - y1)) inside = !inside
    }
    return inside
  }
}

const coords = p => p.x.toFixed(2) + ' ' + p.y.toFixed(2)

// A clipped outside-to-outside wire can leave an isolated fragment on
// the far side of a concave branch tip. Keep the longest continuous run.
function visibleRun(onFace, steps) {
  let best = [0, 0]
  let entry = onFace(0) ? 0 : null
  const keep = exit => {
    if (exit - entry > best[1] - best[0]) best = [entry, exit]
  }
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const inside = onFace(t)
    if (inside === (entry !== null)) continue
    let before = (i - 1) / steps, after = t
    for (let j = 0; j < 7; j++) {
      const mid = (before + after) / 2
      if (onFace(mid) === inside) after = mid
      else before = mid
    }
    if (!inside) keep(before)
    entry = inside ? after : null
  }
  if (entry !== null) keep(1)
  return best
}

function wirePath(point, stops) {
  let wire = 'M' + coords(point(stops[0]))
  for (let i = 1; i < stops.length; i++) {
    const left = stops[i - 1], right = stops[i]
    // A quadratic sag is fully specified by its ends and midpoint.
    const p = point(left), q = point(right), mid = point((left + right) / 2)
    wire += ' Q' + coords({ x: 2 * mid.x - (p.x + q.x) / 2, y: 2 * mid.y - (p.y + q.y) / 2 }) + ' ' + coords(q)
  }
  return wire
}

export function wrapCord(sheet, point, knots) {
  const contains = surfaceTest(sheet)
  const steps = Math.max(80, Math.ceil(sheet.width / 3))
  const [leftEdge, rightEdge] = visibleRun(t => {
    const { x, y } = point(t)
    return contains(x, y)
  }, steps)
  const ties = knots.filter(t => t > leftEdge && t < rightEdge)
  const stops = leftEdge < rightEdge ? [leftEdge, ...ties, rightEdge] : []
  return { wire: stops.length ? wirePath(point, stops) : '', stops, hitches: ties.map(point) }
}
