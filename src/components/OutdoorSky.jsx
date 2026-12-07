import NightSky from './NightSky.jsx'

// Banks are placed by eye. The gaps between their trailing edges let the
// more distant weather show through, especially around the moon.
const distant = [
  ['billow', 9, 7, 89, 5],
  ['shelf', 57, -5, 66, -4],
  ['wisp', 94, 20, 40, 6],
  ['shelf', 36, 49, 88, -7, true],
  ['billow', 84, 65, 81, -2],
  ['wisp', 13, 84, 86, 7],
  ['shelf', 64, 100, 92, -5],
]

const moonlit = [
  ['wisp', 55, 5, 27, -8],
  ['shelf', 89, 7, 27, -6],
  ['fray', 85, 34, 32, -10],
  ['wisp', 59, 45, 23, 3, true],
]

const middle = [
  ['shelf', 12, 18, 66, 6, true],
  ['wisp', 39, 33, 39, -8],
  ['billow', 105, 44, 43, -9],
  ['fray', 74, 60, 54, -5],
  ['shelf', 17, 78, 66, -11],
  ['wisp', 87, 97, 54, 7, true],
]

const near = [
  ['wisp', -4, 38, 58, 9],
  ['billow', 2, 75, 64, -8],
  ['shelf', 106, 87, 79, -9],
  ['fray', 36, 107, 87, 3, true],
]

function CloudBanks({ banks, depth, tone }) {
  return <div className={'cloud-depth cloud-' + tone} data-parallax={depth}>
    {banks.map(([shape, x, y, width, tilt, mirrored]) =>
      <img key={x} src={'/art/cloud-' + shape + '.webp'} alt="" draggable="false" decoding="async"
        style={{
          left: x + '%', top: y + '%', '--bank-width': width,
          transform: 'rotate(' + tilt + 'deg) scaleX(' + (mirrored ? -1 : 1) + ')',
        }}/>
    )}
  </div>
}

export default function OutdoorSky() {
  return <div className="outdoor-sky" data-parallax-origin="top" aria-hidden="true">
    <div className="cloud-camera">
      <CloudBanks banks={distant} depth={-7} tone="distant"/>
      <NightSky/>
      <CloudBanks banks={moonlit} depth={-23} tone="moonlit"/>
      <CloudBanks banks={middle} depth={-61} tone="middle"/>
      <CloudBanks banks={near} depth={-111} tone="near"/>
    </div>
  </div>
}
