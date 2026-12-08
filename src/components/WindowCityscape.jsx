import { useId, useLayoutEffect, useRef, useState } from 'react'
import PeopleMover from './PeopleMover.jsx'

// Lower floors are painted in the coordinates of the corresponding city panorama.
const landscape = {
  panorama: '/city-balcony.webp', width: 1536, height: 1024,
  lower: '/art/city-lower-facades.webp', left: 800, top: 886, lowerWidth: 736, lowerHeight: 2304, nearWall: 1373,
  // Side of the projecting bay, in lower-artwork pixels. The sill drops 8px across it.
  bay: { left: 568, width: 88, sillDrop: 8 },
}
const portrait = {
  panorama: '/city-balcony-portrait.webp', width: 862, height: 1824,
  lower: '/art/city-lower-facades-portrait.webp', left: 350, top: 1240, lowerWidth: 512, lowerHeight: 1696, nearWall: 821,
  bay: { left: 469, width: 43, sillDrop: -14 },
}

export default function WindowCityscape() {
  const view = useRef(null)
  const guidewayClip = useId()
  const lowerFloors = useId()
  const facade = useId()
  const [camera, setCamera] = useState(null)

  useLayoutEffect(() => {
    const pane = view.current.ownerSVGElement
    const room = pane.closest('.tree-zone')
    const panorama = room.closest('.tree-stage').querySelector('.city-art-overlay')
    const framing = panorama.parentElement
    const city = framing.parentElement
    const vertical = window.matchMedia('(max-aspect-ratio: 1/1)')
    function align() {
      const art = vertical.matches ? portrait : landscape
      const picture = panorama.getBoundingClientRect()
      const windowBox = pane.getBoundingClientRect()
      if (!picture.width || !windowBox.width) return
      const paneScale = windowBox.width / pane.viewBox.baseVal.width
      // The city picture ends at the room ceiling. Measure its offset from
      // that boundary so a resize aligns the window at any scroll position.
      const pictureTop = framing.offsetTop + picture.top - framing.getBoundingClientRect().top
      const windowTop = windowBox.top - room.getBoundingClientRect().top
      setCamera({
        art,
        x: (picture.left - windowBox.left) / paneScale,
        y: (pictureTop - city.clientHeight - windowTop) / paneScale,
        sx: picture.width / art.width / paneScale,
        sy: picture.height / art.height / paneScale,
      })
    }
    align()
    const sizes = new ResizeObserver(align)
    for (const node of [panorama, city, room, pane]) sizes.observe(node)
    vertical.addEventListener('change', align)
    return () => {
      sizes.disconnect()
      vertical.removeEventListener('change', align)
    }
  }, [])

  const art = camera?.art
  const nearWall = camera ? Math.min(274, Math.max(16, camera.x + art.nearWall * camera.sx)) : 16
  return <g className="window-cityscape" ref={view}>
    {camera && <>
      <defs>
        <clipPath id={guidewayClip}>
          <rect x="16" y="14" width={nearWall - 16} height="518"/>
        </clipPath>
        <clipPath id={`${facade}-near`}>
          <rect x={nearWall} y="14" width={274 - nearWall} height="518"/>
        </clipPath>
        <clipPath id={`${lowerFloors}-bay`}>
          <rect y={-art.top} width={art.bay.width} height={art.top + art.lowerHeight}/>
        </clipPath>
        <filter id={`${facade}-exposure`} filterUnits="userSpaceOnUse" x="10" y="0" width="270" height="550"
          colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" exponent=".72"/>
            <feFuncG type="gamma" exponent=".72"/>
            <feFuncB type="gamma" exponent=".72"/>
          </feComponentTransfer>
        </filter>
        <filter id={`${facade}-distance`} filterUnits="userSpaceOnUse" x="4" y="-96" width="282" height="742"
          colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="2.8"/>
          {/* Keep a trace of the lit windows and lift night midtones in the distant haze. */}
          <feComposite in2="SourceGraphic" operator="arithmetic" k2=".78" k3=".22"/>
          <feComponentTransfer>
            <feFuncR type="gamma" exponent=".63"/>
            <feFuncG type="gamma" exponent=".63"/>
            <feFuncB type="gamma" exponent=".63"/>
          </feComponentTransfer>
        </filter>
        <g id={facade} transform={`translate(${camera.x} ${camera.y}) scale(${camera.sx} ${camera.sy})`}>
          <g transform={`translate(${art.left} ${art.top})`}>
            {/* Some sills straddle the join, so project the two paintings as one facade. */}
            <g id={lowerFloors}>
              <image href={art.panorama} x={-art.left} y={-art.top} width={art.width} height={art.height} preserveAspectRatio="none"/>
              <image href={art.lower} width={art.lowerWidth} height={art.lowerHeight} preserveAspectRatio="none"/>
            </g>
            {/* Level the bay's sills, keeping verticals plumb and its far corner joined to the front wall. */}
            <g transform={`translate(${art.bay.left} 0)`} clipPath={`url(#${lowerFloors}-bay)`}>
              <g transform={`matrix(1 ${-art.bay.sillDrop / art.bay.width} 0 1 0 ${art.bay.sillDrop})`}>
                <use href={`#${lowerFloors}`} x={-art.bay.left}/>
              </g>
            </g>
          </g>
        </g>
      </defs>
      {/* The projecting corner hides the distant row at the same edge as the guideway. */}
      {nearWall > 16 && <use href={`#${facade}`} filter={`url(#${facade}-distance)`}/>}
      {nearWall < 274 && <g clipPath={`url(#${facade}-near)`}>
        <use href={`#${facade}`} filter={`url(#${facade}-exposure)`}/>
      </g>}
      <rect x="16" y="14" width="258" height="518" fill="url(#common-room-night-glass)"/>
      <g clipPath={`url(#${guidewayClip})`}><PeopleMover rightEdge={nearWall}/></g>
    </>}
  </g>
}
