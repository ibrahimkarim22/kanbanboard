import { starVertices } from './starLayout.js'
import { boughContour } from './boughSurface.js'
import BoughSnow from './BoughSnow.jsx'

export function FirPaint({ id }) {
  return <defs>
    <linearGradient id={id + '-needles'} x1="0%" y1="64%" x2="100%" y2="36%">
      <stop stopColor="#4a6f4c"/>
      <stop offset=".57" stopColor="#5b8051"/>
      <stop offset="1" stopColor="#758e66"/>
    </linearGradient>
    <linearGradient id={id + '-needles-reverse'} href={'#' + id + '-needles'} gradientTransform="translate(1 0) scale(-1 1)"/>
    <linearGradient id={id + '-edge'} x2="0%" y2="100%">
      <stop stopColor="#546e58"/>
      <stop offset=".6" stopColor="#39513f"/>
      <stop offset=".88" stopColor="#263c32"/>
      <stop offset="1" stopColor="#203329"/>
    </linearGradient>
    <linearGradient id={id + '-crease'} x2="0%" y2="100%">
      <stop stopColor="#344d3d" stopOpacity="0"/>
      <stop offset=".65" stopColor="#344d3d" stopOpacity=".68"/>
      <stop offset="1" stopColor="#253c30"/>
    </linearGradient>
  </defs>
}

export function PaperBough({ sheet, paintId, lightFromLeft, faceId, clipId, overhang, shadow, snow, sideSnow, snowFloor }) {
  const { x, y, width, height, neck, profile, flipped } = sheet
  const contour = boughContour(neck, profile)
  const mirror = flipped ? ' translate(1000 0) scale(-1 1)' : ''
  const frame = `translate(${x} ${y}) scale(${width / 1000} ${height / 306})`
  const transform = frame + mirror
  // The branch profiles alternate, but the light stays on the same side of the tree.
  const needles = flipped !== lightFromLeft ? '-needles-reverse' : '-needles'
  return <g id={faceId + '-paint'} fill={`url(#${paintId}${needles})`}>
    <path id={faceId} className="tree-branch-face" transform={transform} d={contour + 'Z'}/>
    <defs><clipPath id={clipId}><use href={'#' + faceId}/></clipPath></defs>
    <g clipPath={`url(#${clipId})`} pointerEvents="none">
      <path d={profile.underside} transform={transform} fill="#365e45"/>
      {neck === 0 && <path transform={frame} fill="#829b6a"
        d="M499 -5 Q493 56 422 112 Q434 87 437 73 Q399 108 349 126 Q447 65 499 -5Z"/>}
      {snow && <g transform={frame}>
        <BoughSnow sheet={sheet} painting={snow} side={sideSnow} floor={snowFloor} id={faceId}/>
      </g>}
      {overhang && <use className="bough-shadow" href={'#' + overhang} x={shadow?.x} y={shadow?.y} fill="#273f34"/>}
    </g>
    <g transform={transform}>
      {profile.seam && <path className="fir-overlap" stroke={`url(#${paintId}-crease)`} d={profile.seam}/>}
      <path className="fir-outline" stroke={`url(#${paintId}-edge)`} d={contour}/>
    </g>
  </g>
}

const bulbs = {
  red: ['#ff6156', '#bf3039', '#ff6246'],
  blue: ['#64acff', '#2d63bc', '#599bff'],
  yellow: ['#ffcf4e', '#d89b27', '#ffbf47'],
}

export function BulbGlows({ prefix }) {
  return Object.entries(bulbs).map(([tone, [, , light]]) => <radialGradient id={prefix + '-glow-' + tone} key={tone}>
    <stop stopColor={light}/>
    <stop offset=".28" stopColor={light} stopOpacity=".82"/>
    <stop offset=".58" stopColor={light} stopOpacity=".39"/>
    <stop offset=".83" stopColor={light} stopOpacity=".09"/>
    <stop offset="1" stopColor={light} stopOpacity="0"/>
  </radialGradient>)
}

export function CandyBulb({ color }) {
  const [face, side] = bulbs[color]
  return <g>
    <path d="M-3.6 4Q-8 7-7 14q1.6 8 7 10 5.8-2.2 7-10 .9-6-3.6-10Z" fill={side}/>
    <path d="M-3.6 4Q-8 7-7 14q1 5.8 4.8 8.8Q3.8 20 5 13.5 6.2 7.7 2.1 4Z" fill={face}/>
    <g className="tree-bulb-fixture">
      <rect x="-3.5" y="-.5" width="7" height="6.3" rx="1.6" fill="#245948"/>
      <path d="M-2.5 2h4.7" stroke="#5e8974" strokeWidth=".9" strokeLinecap="round"/>
    </g>
  </g>
}

export function PaperStar({ width, height }) {
  const radius = Math.min(width * .038, 15)
  const vertices = starVertices.map(([x, y]) => [x * width, y * height])
  const cornerPoint = ([x, y], [nextX, nextY]) => {
    const fraction = Math.min(.24, radius / Math.hypot(nextX - x, nextY - y))
    return (x + (nextX - x) * fraction) + ' ' + (y + (nextY - y) * fraction)
  }
  const shape = vertices.map((vertex, index) => {
    const previous = vertices[(index + vertices.length - 1) % vertices.length]
    const next = vertices[(index + 1) % vertices.length]
    return (index ? 'L' : 'M') + cornerPoint(vertex, previous) + 'Q' + vertex.join(' ') + ' ' + cornerPoint(vertex, next)
  }).join('') + 'Z'
  return <g strokeLinejoin="round">
    <path d={shape} transform="translate(0 4)" fill="#e6a037"/>
    <path d={shape} data-star-face="" fill="#ffd45c" stroke="transparent" strokeWidth="18" vectorEffect="non-scaling-stroke"/>
    <path d={`M ${width * .504} 16 Q ${width * .45} ${height * .122} ${width * .353} ${height * .295} l ${-width * .087} ${height * .017}`}
      stroke="#fff3a7" fill="none" strokeWidth={Math.min(5.5, width * .016)} strokeLinecap="round"/>
    <path d={`M ${width * .819} ${height * .824} l ${width * .022} ${height * .11} -${width * .078} -${height * .045}Z`}
      fill="#f9bb43"/>
  </g>
}
