import { starVertices } from './starLayout.js'
import { boughContour } from './boughSurface.js'

export function PaperBough({ sheet, faceId, clipId, overhang, shadow }) {
  const { x, y, width, height, neck, profile, flipped } = sheet
  const contour = boughContour(neck, profile)
  const mirror = flipped ? ' translate(1000 0) scale(-1 1)' : ''
  const frame = `translate(${x} ${y}) scale(${width / 1000} ${height / 306})`
  const transform = frame + mirror
  return <g fill="#63983d">
    <path id={faceId} className="tree-branch-face" transform={transform} d={contour + 'Z'}/>
    <defs><clipPath id={clipId}><use href={'#' + faceId}/></clipPath></defs>
    <g clipPath={`url(#${clipId})`} pointerEvents="none">
      <path d={profile.underside} transform={transform} fill="#38692e"/>
      {neck === 0 && <path transform={frame} fill="#8ab247"
        d="M499 -5 Q493 56 422 112 Q434 87 437 73 Q399 108 349 126 Q447 65 499 -5Z"/>}
      {overhang && <use className="bough-shadow" href={'#' + overhang} x={shadow?.x} y={shadow?.y} fill="#214b2b"/>}
    </g>
    <g transform={transform}>
      {profile.seam && <path className="fir-overlap" d={profile.seam}/>}
      <path className="fir-outline" d={contour}/>
    </g>
  </g>
}

const bulbs = {
  red: ['#f34b4b', '#bf3039', '#ffaaaa'],
  blue: ['#498ff5', '#2d63bc', '#b1d5ff'],
  yellow: ['#ffd452', '#d89b27', '#fff1a8'],
}

export function BulbGlows() {
  return Object.entries(bulbs).map(([tone, [face, , glint]]) => <radialGradient id={'bulb-glow-' + tone} key={tone}>
    <stop stopColor={glint}/>
    <stop offset=".16" stopColor={glint} stopOpacity=".92"/>
    <stop offset=".43" stopColor={face} stopOpacity=".62"/>
    <stop offset="1" stopColor={face} stopOpacity="0"/>
  </radialGradient>)
}

export function CandyBulb({ color }) {
  const [face, side, glint] = bulbs[color]
  return <g>
    <path d="M-3.6 4Q-8 7-7 14q1.6 8 7 10 5.8-2.2 7-10 .9-6-3.6-10Z" fill={side}/>
    <path d="M-3.6 4Q-8 7-7 14q1 5.8 4.8 8.8Q3.8 20 5 13.5 6.2 7.7 2.1 4Z" fill={face}/>
    <path d="M-3.8 9.2q-1.6 2.4-1 5.4" fill="none" stroke={glint} strokeWidth="2.1" strokeLinecap="round"/>
    <rect x="-3.5" y="-.5" width="7" height="6.3" rx="1.6" fill="#245948"/>
    <path d="M-2.5 2h4.7" stroke="#5e8974" strokeWidth=".9" strokeLinecap="round"/>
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
