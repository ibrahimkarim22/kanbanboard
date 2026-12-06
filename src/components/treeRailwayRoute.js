// Room coordinates from the route sketch. Each group of three points after
// the start gives two handles and the end of a cubic, in travel order.
const drawingWidth = 1904
const drawingHeight = 1374
const floorLine = 1342
const platformLine = 1217
const floorClimb = [
  [419, floorLine],
  [680, floorLine], [908, 1317], [1050, 1263],
  [1310, 1164], [1655, 1011], [1904, 846],
]
const windowDescent = [
  [1904, 589],
  [1690, 534], [1360, 467], [992, 435],
  [650, 405], [318, 349], [0, 282],
]
const windowTop = [
  [0, 158],
  [200, 183], [382, 146], [528, 133],
  [762, 112], [1330, 96], [1904, 105],
]
const middleCrossing = [
  [1904, 419],
  [1590, 470], [1190, 495], [880, 506],
  [560, 517], [285, 540], [0, 576],
]
const lowerCrossing = [
  [0, 709],
  [180, 737], [530, 729], [780, 734],
  [1130, 741], [1580, 740], [1904, 763],
]
const stationApproach = [
  [1904, 1117],
  [1720, 1189], [1480, 1177], [1260, 1199],
  [1085, 1216.5], [845, platformLine], [648, platformLine],
]

function levelRail(from, to, y) {
  const handle = (to - from) / 3
  return [[from, y], [from + handle, y], [to - handle, y], [to, y]]
}

export function treeRailwayRoute({ width, roomHeight, stationX, stationY }) {
  const scaleX = width / drawingWidth
  const scaleY = roomHeight / drawingHeight
  const gradeScale = Math.min(scaleX, scaleY)
  // Keep each crossing at its height in the room. On a narrow screen,
  // compress its rise with its width so the carriages can still ride it.
  function trace(points, guideY, roomY = guideY * scaleY) {
    const scaled = points.map(([x, y]) => [x * scaleX, roomY + (y - guideY) * gradeScale])
    const curves = []
    for (let i = 0; i < scaled.length - 1; i += 3) curves.push(scaled.slice(i, i + 4))
    return curves
  }

  const groundY = roomHeight - Math.min(18, width * .023)
  const railY = groundY - Math.min(14, width * .039)
  const x = width * .045
  const endX = floorClimb[0][0] * scaleX
  const join = stationApproach.at(-1)[0] * scaleX
  return [
    // 1. The platform sits against the hearth, behind the parcels on the rug.
    { depth: 'back', curves: [levelRail(stationX, 0, stationY)] },
    // 2. Re-enter low on the left, then climb in front of the presents.
    { depth: 'front', floating: true, trestle: { x, endX, railY, groundY }, curves: [
      levelRail(0, x, railY), levelRail(x, endX, railY), ...trace(floorClimb, floorLine, railY),
    ] },
    // 3–6. The first westbound pass disappears behind the branches. The
    // next three run in front, in the order of the numbered drawing.
    { depth: 'back', floating: true, curves: trace(windowDescent, 435) },
    { depth: 'front', floating: true, curves: trace(windowTop, 119) },
    { depth: 'front', floating: true, curves: trace(middleCrossing, 506) },
    { depth: 'front', floating: true, curves: trace(lowerCrossing, 734) },
    // 7. Stay behind the roots and presents all the way back to the platform.
    { depth: 'back', continues: true, curves: trace(stationApproach, platformLine, stationY) },
    { depth: 'back', continues: true, curves: [levelRail(join, stationX, stationY)] },
  ]
}
