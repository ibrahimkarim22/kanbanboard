import { starVertices } from './starLayout.js'
import { paperShape } from './boughDrawing.js'

const paperColors = [
  ['#2ca579', '#177c5c', '#66be91'],
  ['#21966b', '#126e56', '#53b187'],
  ['#259d70', '#167655', '#63ba8a'],
  ['#19885f', '#116a4c', '#48a87c'],
  ['#219168', '#116d52', '#57ae80'],
  ['#1b8a65', '#116b51', '#49a779'],
]

export function PaperBough({ x, y, width, height, neck, layer }) {
  const shape = paperShape(neck)
  const [face, edge, fleck] = paperColors[layer % paperColors.length]
  const mirror = layer % 2 === 1 ? 'translate(1000 0) scale(-1 1)' : undefined
  return <svg x={x} y={y} width={width} height={height} viewBox="0 0 1000 306" preserveAspectRatio="none" overflow="visible">
    <g transform={mirror}>
      <path d={shape} transform="translate(0 8)" fill="#073f3b" opacity=".20"/>
      <path d={shape} transform="translate(0 4.6)" fill={edge}/>
      <path className="tree-branch-face" d={shape} fill={face}/>
      <path d={shape} fill="url(#fir-paper-wash)"/>
      <g fill={edge} opacity=".40">
        <path d="M508 64q-18 32-53 54 26-10 34-16-8 13-29 29 36-15 48-46-3 6-13 13 11-16 13-34Z"/>
        <path d="M710 125q16 20 40 33-12-2-20-4 11 12 32 21-27-5-48-23 8 11 10 17-20-17-25-38 9 11 18 15Z"/>
        <path d="M301 164q-13 20-37 34 13-3 20-7-8 13-24 23 26-7 37-28-1 8-5 15 15-14 17-30l-12 15Z"/>
      </g>
      <g fill={edge} opacity=".61">
        <path d="M20 216q20 24 64 21-24 10-48-3-15-9-16-18Zm61 43q29-4 64-23-11 14-28 19-19 6-36 4Zm151 19q31-6 74-31-18 24-48 29-15 2-26 2Zm186 9q26-9 51-27-10 17-29 24-12 5-22 3Z"/>
        <path d="M590 275q15-12 21-29-3 20-13 27-4 3-8 2Zm103-7q28 3 57-15-9 15-29 18-13 2-28-3Zm151-13q29 4 52-6-17 14-36 11-11-1-16-5Zm91-21q29-5 47-17-9 16-30 20-12 3-17-3Z"/>
      </g>
      <g fill={fleck}>
        <path d="M59 207q34-2 62-20-16 17-35 22-15 4-27-2Zm68 20q18-5 38-18-8 12-22 18-10 4-16 0Z"/>
        <path d="M222 205q18-7 29-21-4 15-17 22-9 4-12-1Zm530 20q25 11 48 5-13 12-34 5-10-3-14-10Zm79-33q27 15 47 10-15 10-31 4-8-3-16-14Z"/>
      </g>
      <g fill="none" stroke={fleck} opacity=".88" strokeWidth="2.6" strokeLinecap="round">
        <path d="m185 177 8-6m-2 12 11-8m80 66 11-8m5 5 5-5m388-45 8 6m5-2 9 6m143 25 9 1m0-7 13 1"/>
      </g>
    </g>
  </svg>
}

const bulbs = {
  red: ['#ff756d', '#df4e55', '#ffb79d'],
  pink: ['#ff9abe', '#e46e9b', '#ffd7e2'],
  yellow: ['#ffd557', '#f1a73a', '#fff4a4'],
  blue: ['#a9a9ff', '#8986e8', '#dfdcff'],
  mint: ['#9de7d0', '#6ac6b2', '#e4fff2'],
  orange: ['#ffad70', '#ec9057', '#ffddac'],
}

export function BulbGlows() {
  return <><linearGradient id="fir-paper-wash" x1="0%" y1="65%" x2="100%" y2="36%">
    <stop stopColor="#064f45" stopOpacity=".19"/><stop offset=".37" stopColor="#174e30" stopOpacity="0"/>
    <stop offset=".73" stopColor="#f6da85" stopOpacity=".085"/><stop offset="1" stopColor="#b9e1ba" stopOpacity=".05"/>
  </linearGradient>{Object.entries(bulbs).map(([tone, [face]]) => <radialGradient id={'bulb-glow-' + tone} key={tone}>
    <stop offset=".1" stopColor={face} stopOpacity=".88"/>
    <stop offset=".52" stopColor={face} stopOpacity=".46"/>
    <stop offset="1" stopColor={face} stopOpacity="0"/>
  </radialGradient>)}</>
}

export function CandyBulb({ color, angle = 0 }) {
  const [face, side, glint] = bulbs[color]
  return <g transform={'rotate(' + angle + ')'}>
    <ellipse className="tree-light-halo" cy="13" rx="18" ry="21" fill={'url(#bulb-glow-' + color + ')'}/>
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
