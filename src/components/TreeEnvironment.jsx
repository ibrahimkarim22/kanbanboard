import { useRef } from 'react'
import CityWindow from './CityWindow.jsx'
import FoxTheatreLights from './FoxTheatreLights.jsx'
import { Fireplace, RoomWindow } from './HouseFixtures.jsx'
import SleepingCat, { WindowSeat } from './SleepingCat.jsx'
import useSceneryVisibility from './useSceneryVisibility.js'
import '../scss/_environments.scss'

function NightSky() {
  return <>
    <svg className="sky-constellation" data-parallax="12" viewBox="0 0 215 124">
      <path d="m12 95 47-37 31 14 42-49 40 10 30-22" fill="none" stroke="#b1b9f1" strokeWidth="1.2" strokeDasharray="3 5" />
      <g fill="#d7daf8">
        <circle cx="12" cy="95" r="2.8"/><circle cx="59" cy="58" r="3.5"/><circle cx="90" cy="72" r="2.5"/>
        <circle cx="172" cy="33" r="3"/><circle cx="202" cy="11" r="2.5"/>
        <path d="m132 14 2.8 6.2 5.4 2.3-5.4 2.5-2.8 7.3-2.6-7.2-5.7-2.6 5.7-2.5Z"/>
      </g>
    </svg>
    <svg className="sky-moon" data-parallax="27" viewBox="0 0 170 164">
      <defs>
        <radialGradient id="moon-halo">
          <stop offset=".34" stopColor="#dde9ff" stopOpacity=".17"/>
          <stop offset=".74" stopColor="#c6d9ff" stopOpacity=".055"/>
          <stop offset="1" stopColor="#c6d9ff" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id="moon-paper" x2=".7" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#fff9d6"/><stop offset=".65" stopColor="#f8eac5"/><stop offset="1" stopColor="#d8dced"/>
        </linearGradient>
      </defs>
      <circle cx="85" cy="82" r="81" fill="url(#moon-halo)"/>
      <path d="M104 24C75 15 43 31 33 61c-11 33 9 64 41 71 28 6 56-11 65-34-21 12-45 11-62-3-25-20-20-53 7-66 6-3 12-4 20-5Z" fill="url(#moon-paper)"/>
      <path d="M33 61c-8 35 12 60 42 67 20 4 42-2 56-15-15 17-36 24-57 19-32-7-52-38-41-71Z" fill="#c4cbdc"/>
      <g fill="#d8cbaa" opacity=".7">
        <ellipse cx="55" cy="101" rx="4.5" ry="3.4" transform="rotate(38 55 101)"/>
        <circle cx="47" cy="89" r="1.8"/><ellipse cx="74" cy="117" rx="3" ry="1.8"/>
      </g>
      <path d="M44 48q5-8 14-13m-17 20 1-3" fill="none" stroke="#fffcef" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  </>
}

function City() {
  const city = useRef(null)
  useSceneryVisibility(city, '.city-framing, .city-snow')
  return <div className="city-view" ref={city}>
    <div className="city-framing" data-parallax="-5">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet="/city-balcony-portrait.webp" />
        <img className="city-panorama" src="/city-balcony.webp" alt="" draggable="false" decoding="async"
          width="1536" height="1024" />
      </picture>
      <div className="city-art-overlay" aria-hidden="true">
        <FoxTheatreLights/>
        <CityWindow/>
      </div>
    </div>
    <div className="city-snow"/>
  </div>
}

const wallPaintings = [
  { frame: 'gilt', image: 'winter-castle-cartoon.svg' },
  { frame: 'oval', image: 'window-tabby-portrait-cartoon.svg' },
  { frame: 'oak', image: 'red-poppies-cel.webp' },
  { frame: 'panoramic', image: 'evening-train-cel.webp' },
  { frame: 'octagonal', image: 'luna-moth-cel.webp' },
  { frame: 'seascape', image: 'coastal-lighthouse-cel.webp' },
  { frame: 'still-life', image: 'copper-teapot-cel.webp' },
  { frame: 'violin', image: 'parlor-violin-cel.webp' },
]

function Room() {
  const room = useRef(null)
  useSceneryVisibility(room, '.room-window, .room-hearth, .hearth-cat')
  return <div className="room-view" ref={room}>
    <div className="room-floor"><div className="window-floor-light"/></div>
    <div className="room-gallery">
      {wallPaintings.map(({ frame, image }) => <img key={frame} className={'painting-' + frame}
        src={'/art/' + image} alt="" loading="lazy" decoding="async" draggable="false"/>)}
    </div>
    <RoomWindow/>
    <WindowSeat/>
    <Fireplace/>
    <SleepingCat/>
  </div>
}

export default function TreeEnvironment({ status }) {
  return <div className={'tree-environment environment-' + status} aria-hidden="true">
    {status === 'done' ? <NightSky/> : status === 'progress' ? <City/> : <Room/>}
  </div>
}
