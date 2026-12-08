import { useRef } from 'react'
import CityRoofline from './CityRoofline.jsx'
import CityWindow from './CityWindow.jsx'
import FoxTheatreLights from './FoxTheatreLights.jsx'
import { Fireplace, RoomWindow } from './HouseFixtures.jsx'
import SleepingCat, { WindowSeat } from './SleepingCat.jsx'
import useSceneryVisibility from './useSceneryVisibility.js'
import '../scss/_environments.scss'

function CityPlate({ art, className }) {
  return <picture>
    <source media="(max-aspect-ratio: 1/1)" srcSet={'/art/city-' + art + '-portrait.webp'} />
    <img className={'city-plate ' + className} src={'/art/city-' + art + '.webp'} alt=""
      draggable="false" decoding="async" width="1536" height="1024" />
  </picture>
}

function City() {
  const city = useRef(null)
  useSceneryVisibility(city, '.city-framing')
  return <div className="city-view" ref={city}>
    <div className="city-framing">
      <div className="city-art-overlay" aria-hidden="true">
        <div className="city-building-crop">
          <CityPlate art="distance" className="city-skyline"/>
          <span className="gm-roof-beacon"/>
          <FoxTheatreLights/>
          <CityPlate art="courtyard" className="city-apartments"/>
        </div>
        <img className="city-rooftop-sleigh" src="/art/rooftop-sleigh.webp" width="768" height="320"
          alt="" draggable="false" decoding="async"/>
        <CityPlate art="rooftop" className="city-panorama"/>
        <CityRoofline/>
        <CityWindow/>
      </div>
    </div>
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
    {status === 'progress' ? <City/> : <Room/>}
  </div>
}
