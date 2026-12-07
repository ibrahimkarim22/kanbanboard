import { useRef } from 'react'
import useSceneryVisibility from './useSceneryVisibility.js'
import '../scss/_night-sky.scss'

// Positions are percentages of the illustrated sky.
const twinklingStars = [
  [4, 32], [8, 54], [11, 13], [14, 69], [17, 38], [20, 25], [23, 82],
  [26, 7], [28, 46], [31, 18], [34, 57], [37, 35], [40, 74], [43, 12],
  [47, 43], [52, 30], [55, 87], [58, 8], [60, 23], [64, 61], [66, 37],
  [69, 17], [72, 76], [75, 42], [79, 32], [81, 64], [84, 9], [87, 20],
  [89, 53], [92, 38], [95, 83], [97, 14],
]

function ChristmasMoon() {
  return <svg className="sky-moon" data-parallax="-13" viewBox="0 0 170 164">
    <defs>
      <linearGradient id="moon-paper" x2=".7" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#fff9d6"/><stop offset=".65" stopColor="#f8eac5"/><stop offset="1" stopColor="#d8dced"/>
      </linearGradient>
    </defs>
    <path d="M104 24C75 15 43 31 33 61c-11 33 9 64 41 71 28 6 56-11 65-34-21 12-45 11-62-3-25-20-20-53 7-66 6-3 12-4 20-5Z" fill="url(#moon-paper)"/>
    <path d="M33 61c-8 35 12 60 42 67 20 4 42-2 56-15-15 17-36 24-57 19-32-7-52-38-41-71Z" fill="#c4cbdc"/>
    <g fill="#d8cbaa" opacity=".7">
      <ellipse cx="55" cy="101" rx="4.5" ry="3.4" transform="rotate(38 55 101)"/>
      <circle cx="47" cy="89" r="1.8"/><ellipse cx="74" cy="117" rx="3" ry="1.8"/>
    </g>
    <path d="M44 48q5-8 14-13m-17 20 1-3" fill="none" stroke="#fffcef" strokeWidth="2" strokeLinecap="round"/>
  </svg>
}

export default function NightSky() {
  const sky = useRef(null)
  useSceneryVisibility(sky, '.space-stars')
  return <div className="night-sky" ref={sky}>
    <div className="space-stars">
      {twinklingStars.map(([x, y], i) => <i key={x} style={{
        left: x + '%', top: y + '%',
        animationDelay: -(i * 1.73) + 's',
      }}/>)}
    </div>
    <ChristmasMoon/>
  </div>
}
