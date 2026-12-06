import { BulbGlows, CandyBulb } from './TreePaper.jsx'
import { tones } from './boughDrawing.js'

const wireRed = '#b52c39'
const glowPeriods = [11.5, 14, 12.5, 15.5]

export function TrimmingPaint({ prefix }) {
  return <defs>
    <BulbGlows prefix={prefix}/>
    <g id={prefix + '-bow'} strokeLinejoin="round">
      <path d="M0 1q-8 12-12 24l5-2 3 3q2-13 7-20 3 13 10 18l1-5 5 1Q10 9 5 0Z" fill="#b8474e"/>
      <path d="M1-1c-5-4-15-11-20-9-4 2-3 15 0 17 5 2 14-2 21-7 5 5 14 10 18 8 4-3 4-14 1-16-4-3-14 2-20 7Z" fill="#e06462" stroke="#983e43" strokeWidth="1.3"/>
      <path d="M-17-6q8 1 15 6-8-2-14 0Zm23 6q6-3 12-5-4 4-11 7Z" fill="#fa9c7e"/>
      <path d="M-3-3q4-3 7 0l1 6q-3 3-7 0Z" fill="#ee806b"/>
    </g>
    {tones.map(color =>
      <g key={color} id={prefix + '-bulb-' + color}><CandyBulb color={color}/></g>)}
  </defs>
}

function BulbCord({ cord, prefix, index, unit, activeIndex, clip }) {
  const gauge = unit * cord.gauge
  return <g className="tree-face-cord" pointerEvents="none">
    <g clipPath={clip}>
      <path className="tree-light-wire" d={cord.wire} fill="none" stroke={wireRed}
        strokeWidth={gauge * 2.9} strokeLinecap="square" strokeLinejoin="round"/>
      {cord.hitches.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) scale(${cord.variation % 2 ? -unit : unit} ${unit})`}
        fill="none" strokeLinecap="round">
        <path d="M-3 0q-6 7-9 5c-2-2 3-6 8-6" stroke={wireRed} strokeWidth="1.9"/>
        <path d="m-2-2 3 4" stroke="#da8174" strokeWidth="1.7"/>
      </g>)}
    </g>
    <g id={`${prefix}-lamps-${index}`} data-light-string="">
      {cord.lights.map((lamp, i) => {
        const active = i === activeIndex
        const { color, drop } = lamp
        // Leave some bulbs steady. Start the others partway through their own
        // cycle so the whole string never switches on together at page load.
        const twinkles = !lamp.steady && (i + cord.variation) % 3 !== 1
        const period = glowPeriods[(i + 2 * cord.variation) % glowPeriods.length]
        const delay = -((i * 4.1 + cord.variation * 2.3 + 3) % period)
        return <g key={lamp.t} data-string-bulb="" className={active ? 'tree-interactive-glass' : undefined}
          transform={`translate(${lamp.x} ${lamp.y}) rotate(${lamp.angle}) scale(${cord.bulbScale})`}>
          <ellipse className="tree-light-halo" data-twinkle={twinkles || undefined}
            cy={drop + 13} rx="23" ry="25" fill={`url(#${prefix}-glow-${color})`}
            style={twinkles ? { '--glow-period': period + 's', '--glow-delay': delay + 's' } : undefined}/>
          <path className="tree-bulb-fixture" d={`M0 0q${lamp.angle < 0 ? -2 : 2} ${drop / 2} 0 ${drop}`}
            fill="none" stroke={wireRed} strokeWidth="1.9"/>
          <use className="tree-light-glass" href={'#' + prefix + '-bulb-' + color} y={drop}/>
        </g>
      })}
    </g>
  </g>
}

export function Garland({ strand, prefix, index, unit, clipId, activeIndex }) {
  const bow = strand.variation % 3 === 1
  const bowAt = strand.point(index % 2 ? .70 : .28)
  const clip = 'url(#' + clipId + ')'
  return <g className="tree-garland" pointerEvents="none">
    <BulbCord cord={strand} {...{ prefix, index, unit, activeIndex, clip }}/>
    {bow && <g clipPath={clip}><use href={'#' + prefix + '-bow'}
      transform={`translate(${bowAt.x} ${bowAt.y}) rotate(${index % 2 ? 12 : -13}) scale(${unit * .94})`}/></g>}
  </g>
}
