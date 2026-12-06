import { useRef } from 'react'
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

function Clouds() {
  return <svg className="city-clouds" data-parallax="-24" viewBox="0 0 960 165">
    <g fill="var(--cloud-face)">
      <path d="M16 110c6-8 15-12 27-10 1-18 17-26 30-20 6-21 39-26 53-9 10 0 17 5 21 15 14-4 27 2 31 12 15 1 21 4 25 11-45 7-137 8-187 1Z"/>
      <path d="M356 39c5-7 14-9 23-7 8-16 29-17 36-1 11-5 24-1 31 8-17 4-72 5-90 0Z"/>
      <path d="M713 77c5-10 14-14 25-13 4-15 20-21 33-15 11-25 45-23 57 0 10-1 17 5 20 11 18-2 30 5 35 15-39 6-121 9-170 2Z"/>
    </g>
    <path d="M17 121h42m10 0 20-.5m661-33 56-1m10-1h15" stroke="var(--cloud-face)" strokeWidth="3" strokeLinecap="round"/>
  </svg>
}

function Uptown() {
  return <svg className="city-uptown" viewBox="0 0 322 245">
    <path fill="var(--city-far)" d="M0 101h33v14h12V78h31v14h12v57h13v-42h32V84h15V64h21v18h9v39h18v-17h21v10h17V78h15V62h20v18h15v37h9V99h31v146H0Z"/>
    <path fill="var(--city-mid)" d="M0 142h22v-35h20v-9h21v9h13v46h29V89h10V67h11V55h17v12h12v22h9v62h20v-34h12v-11h21v11h11v44h18v-22h14v-20h30v11h14v24h18v91H0Z"/>
    <g stroke="var(--city-window)" strokeWidth="3.5" strokeLinecap="round">
      <path d="M121 87v5m11-10v8m12 9v5m-26 13v4m-65-4v4m11 9v4m145-9v5m51 12v5"/>
    </g>
    <path fill="var(--city-near)" d="M0 196h17v-36h52v10h19v36h14v-22h38v-13l24 1v14h9v14h17v-35h37v-6h16v29h19v-28h48v15h12v70H0Z"/>
    <g fill="var(--city-near)">
      <path d="m34 137 13-8 14 8Zm3 2h21l-1 14H38Z"/><path d="m39 152-3 9h3l3-9Zm13 0 3 9h3l-3-9Z"/>
    </g>
    <path fill="none" stroke="var(--city-window)" strokeWidth="4" strokeLinecap="round" d="M28 173v4m12-5v4m12 9v4m64 5v4m12-3v3m75-20v4m13-6v4m62-9v4m12 10v4"/>
  </svg>
}

function Midtown() {
  return <svg className="city-midtown" viewBox="0 0 294 270">
    <path fill="var(--city-far)" d="M0 165h22v-32h18v-15h21v13h14v26h12v-53h19v-8h15v11h20v36h19v-29h13v-8h25v16h12v13h14V93h18v-9h20v16h16v51h16v119H0Z"/>
    <path fill="var(--city-mid)" d="M0 183h15v-30h29v14h18v-51h11v-9h25v9h10v52h12v-17h22v-8h21v28h13v-31h34v-11h9v-18h18v-9h19v9h14v23h18v-5h6v141H0Z"/>
    <g fill="var(--city-near)">
      <path d="M94 230v-91h10v-33h9V85h10V74h7V61h7V43h7v17h7v14h7v12h10v22h9v32h9v90Z"/>
      <path d="m138 44 2.5-35 2.5 35Z"/>
      <path d="M0 218h11v-32h21v-9h22v14h16v23h15v-30h24v17h24v-10h27v5h13v-32h38v21h12v-25h14v-20h17v-12h21v12h19v130H0Z"/>
    </g>
    <path d="M130 77h20m-21 9h22m-22 8h22" fill="none" stroke="var(--city-reflection)" strokeWidth="2.6" strokeLinecap="round"/>
    <g fill="none" stroke="var(--city-reflection)" strokeWidth="3">
      <path d="M121 109v45m10-54v65m10-66v60m11-56v50m10-39v37"/>
    </g>
    <path fill="none" stroke="var(--city-window)" strokeWidth="4" strokeLinecap="round" d="M120 121v6m11 17v6m11-39v6m10 16v5m34 41v5m14 1v5m47-31v5m19 3v5m9-20v6m-238 44v5m12-12v5"/>
  </svg>
}

function City() {
  return <div className="city-view">
    <Clouds/>
    <svg className="city-distance" data-parallax="-7" viewBox="0 0 1200 100" preserveAspectRatio="none">
      <path d="M0 38h29v14h18V22h23v13h12v48h34V58h31V36h17V14h22v18h20v39h34V48h16V36h23v20h19V28h34v34h17V45h21v-9h16v28h17v14h31V61h23v-7h17v20h24V51h28v7h17V33h28v10h20v14h33v10h15V28h30v14h21v22h19V45h19v10h30V35h12V20h29v27h28v20h34V52h18V36h26v22h18V26h22v12h16v34h35V49h15V36h32v12h14v14h23V34h27v10h21v28h19V49h15V20h25v26h32v18h22V34h19v13h26v11h17V37h18v12h55v51H0Z" />
    </svg>
    <Uptown/><Midtown/>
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
