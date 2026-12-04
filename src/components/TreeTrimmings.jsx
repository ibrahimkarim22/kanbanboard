import { CandyBulb } from './TreePaper.jsx'
import { paperShape, tones } from './boughDrawing.js'


const baublePaint = ['#dc676b', '#e2b65e', '#92bbab', '#d695a9']
const trinketPositions = [
  [[.28, .55], [.69, .39], [.85, .62]],
  [[.70, .53], [.40, .40], [.18, .63]],
  [[.42, .57], [.82, .48], [.18, .37]],
  [[.58, .43], [.19, .66], [.80, .72]],
]

export function TrimmingPaint({ prefix }) {
  return <defs>
    <linearGradient id={prefix + '-braid'}>
      <stop stopColor="#806448"/><stop offset=".14" stopColor="#e7ba73"/>
      <stop offset=".48" stopColor="#ffe2a5"/><stop offset=".79" stopColor="#e9b468"/><stop offset="1" stopColor="#80653e"/>
    </linearGradient>
    <radialGradient id={prefix + '-glow'}>
      <stop stopColor="#fff6ba" stopOpacity=".9"/><stop offset=".33" stopColor="#ffd673" stopOpacity=".47"/>
      <stop offset="1" stopColor="#ffcb67" stopOpacity="0"/>
    </radialGradient>
    <g id={prefix + '-fairy'}>
      <circle r="11" fill={'url(#' + prefix + '-glow)'}/>
      <circle r="2.4" fill="#fff1ad"/><circle r="1.15" fill="#fffcdb"/>
    </g>
    <g id={prefix + '-lamp'}>
      <circle r="12" fill={'url(#' + prefix + '-glow)'}/>
      <ellipse rx="2.2" ry="2.9" fill="#ffe0a0"/><circle r="1.15" fill="#fff4d2"/>
    </g>
    <g id={prefix + '-glint'}>
      <use href={'#' + prefix + '-lamp'}/>
      <path d="m0-8 1.3 6.6L6 0 1.3 1.4 0 8-1.3 1.4-6 0l4.7-1.4Z" fill="#fff1c0" opacity=".88"/>
    </g>
    <g id={prefix + '-sprig'} strokeLinecap="round">
      <path d="M1 0C-1 14-13 29-31 39" fill="none" stroke="#397b56" strokeWidth="1.9"/>
      <path d="M-2 9q-6 10-19 15 5-7 13-12Zm-5 10q-12 11-27 11 9-8 22-10Zm-7 9q-13 9-27 7 11-6 22-7Zm-7 5q-9 8-22 9 8-6 17-9Z" fill="#599b72"/>
      <path d="M-3 10q3 12-5 21-1-11 3-19Zm-7 11q1 14-10 23 3-15 9-22Zm-9 10q-3 10-14 17 4-10 12-15Z" fill="#246e51"/>
      <path d="m-9 18-5 4m-7 8-7 3m18-10-2 6" fill="none" stroke="#85b28b" strokeWidth="1.15"/>
    </g>
    <g id={prefix + '-bow'} strokeLinejoin="round">
      <path d="M0 1q-8 12-12 24l5-2 3 3q2-13 7-20 3 13 10 18l1-5 5 1Q10 9 5 0Z" fill="#b8474e"/>
      <path d="M1-1c-5-4-15-11-20-9-4 2-3 15 0 17 5 2 14-2 21-7 5 5 14 10 18 8 4-3 4-14 1-16-4-3-14 2-20 7Z" fill="#e06462" stroke="#983e43" strokeWidth="1.3"/>
      <path d="M-17-6q8 1 15 6-8-2-14 0Zm23 6q6-3 12-5-4 4-11 7Z" fill="#fa9c7e"/>
      <path d="M-3-3q4-3 7 0l1 6q-3 3-7 0Z" fill="#ee806b"/>
    </g>
    <g id={prefix + '-bauble'}>
      <path d="M1-15Q-1-9 0-6" fill="none" stroke="#dcbd7e" strokeWidth="1.3"/>
      <circle cy="3" r="8.5" fill="currentColor" stroke="#305e4c" strokeWidth="1"/>
      <path d="M-7 5q4 8 12 4-7 8-12-4" fill="#794e37" opacity=".42"/>
      <path d="M-7.3 5q8 4 15-1" fill="none" stroke="#f6d79d" strokeWidth="1.5"/>
      <path d="M-5 0q.8-2 3-3" fill="none" stroke="#ffebc0" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M-2.8-7h5.6v3h-5.6Z" fill="#e1b966"/>
    </g>
    <g id={prefix + '-finial'}>
      <path d="m0-13-1 11" stroke="#ebcd91" strokeWidth="1.3"/>
      <path d="M-1-4C-4 0-8 2-8 6q0 5 7 8l2 4 2-4q7-4 7-9C10 1 3 0 2-4Z" fill="currentColor" stroke="#41694f"/>
      <path d="M-6 6Q0 4 7 7m-9-7-2 3" fill="none" stroke="#ffdfa1" strokeWidth="1.5"/>
      <path d="M-2.5-5h5v2.7h-5Z" fill="#d8b875"/>
    </g>
    {[...new Set(tones)].map(color =>
      <g key={color} id={prefix + '-bulb-' + color}><CandyBulb color={color}/></g>)}
  </defs>
}

function BulbCord({ cord, prefix, unit, variation, activeIndex = -1, color, fine = false }) {
  const gauge = unit * cord.gauge
  return <g className={fine ? 'tree-return-cord' : 'tree-face-cord'} pointerEvents="none">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={cord.wire} transform="translate(0 2)" stroke="#104f40" opacity=".68" strokeWidth={gauge * 4.6}/>
      <path d={cord.wire} stroke={fine ? '#bb995f' : 'url(#' + prefix + '-braid)'} strokeWidth={gauge * 3.4}/>
      <path d={cord.wire} stroke={fine ? '#e6c891' : '#fff0b8'} strokeWidth={gauge * 1.8} strokeDasharray={gauge + ' ' + gauge * 5.5}/>
    </g>
    {cord.hitches.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) scale(${unit})`}
      fill="none" stroke="#2a6b4e" strokeWidth="2" strokeLinecap="round">
      <path d="m-5-5 8 8m-5-6 4-1"/>
    </g>)}
    {cord.fairy.map((p, i) => <use key={i} href={'#' + prefix + '-fairy'}
      transform={`translate(${p.x} ${p.y}) scale(${unit * (i % 3 === 0 ? 1.1 : .87)})`}/>)}
    {[0, 1, 2].map(phase => <g key={phase} className={!fine && phase === variation % 3 ? 'tree-light phase-' + phase : undefined}>
      {cord.lights.map((lamp, i) => {
        if (i % 3 !== phase) return null
        const active = i === activeIndex
        const scale = active ? unit * 1.37 : unit * (fine ? .55 : .52 + Math.sin(lamp.t * Math.PI) * .33)
        return <g key={i} className={active ? 'tree-interactive-glass' : undefined}
          transform={`translate(${lamp.x} ${lamp.y}) rotate(${lamp.angle}) scale(${scale})`}>
          {active ? <CandyBulb color={color}/> : <use href={'#' + prefix + '-bulb-' + lamp.color}/>}
        </g>
      })}
    </g>)}
  </g>
}

export function Garland({ sheet, strand, prefix, index, unit, activeIndex, color }) {
  const { x, y, width, height, neck, layer } = sheet
  const id = prefix + '-cut-' + index
  const mirror = layer % 2 ? ' translate(1000 0) scale(-1 1)' : ''
  const transform = 'translate(' + x + ' ' + y + ') scale(' + width / 1000 + ' ' + height / 306 + ')' + mirror
  const bow = strand.variation % 3 === 1
  const bowAt = strand.front.point(index % 2 ? .70 : .28)
  const trinkets = trinketPositions[strand.variation % trinketPositions.length].slice(0, width < 430 ? 2 : 3)
  return <>
    <defs><clipPath id={id}><path d={paperShape(neck)} transform={transform}/></clipPath></defs>
    <g className="tree-garland" clipPath={'url(#' + id + ')'}>
      {[[.28, .30], [.52, .44], [.79, .36], [.10, .70], [.68, .71]].map(([tx, ty], i) => {
        const shift = Math.sin(strand.variation * 2 + i) * .043
        const flip = tx > .5 ? -1 : 1
        const k = unit * (i === 1 ? 1.27 : .92)
        return <use key={i} href={'#' + prefix + '-sprig'} opacity={i < 3 ? .81 : .52}
          transform={`translate(${x + width * (tx + shift)} ${y + height * (ty + shift)}) rotate(${(i % 3 - 1) * 13}) scale(${k * flip} ${k})`}/>
      })}
      <g className="tree-fairy-drape" opacity=".84">
        <path d={strand.inner.wire} fill="none" stroke="#526e4e" strokeWidth={unit * 1.8} opacity=".74"/>
        <path d={strand.inner.wire} fill="none" stroke="#c1ad73" strokeWidth={unit * .95} opacity=".81"/>
        {strand.inner.lights.map((lamp, i) => <use key={i} href={'#' + prefix + (lamp.glint ? '-glint' : '-lamp')}
          transform={`translate(${lamp.x} ${lamp.y}) scale(${lamp.size * unit})`}/>)}
      </g>
      {trinkets.map(([tx, ty], i) => <use key={i} href={'#' + prefix + ((strand.variation + i) % 3 ? '-bauble' : '-finial')}
        color={baublePaint[(strand.variation + i) % baublePaint.length]}
        transform={`translate(${x + width * tx} ${y + height * ty}) scale(${unit * (i === 1 ? 1.15 : .94)})`}/>)}
      {strand.crossing && <BulbCord cord={strand.crossing} {...{ prefix, unit }} variation={strand.variation} fine/>}
      <BulbCord cord={strand.front} {...{ prefix, unit, activeIndex, color }} variation={strand.variation}/>
      {bow && <use href={'#' + prefix + '-bow'}
        transform={`translate(${bowAt.x} ${bowAt.y}) rotate(${index % 2 ? 12 : -13}) scale(${unit * .94})`}/>}
    </g>
  </>
}
