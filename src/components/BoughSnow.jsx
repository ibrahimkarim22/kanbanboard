function SnowPaint({ painting, id }) {
  return <>
    <path fill="#879fc2" d={painting.bank}/>
    <path fill={`url(#${id}-snow-face)`} d={painting.face}/>
    <path fill="#e6edf5" d={painting.ridge}/>
  </>
}

// The snow and foliage share a drawing frame. Compress tall phone tiers
// about the hem so their snow keeps the same resting place on the branch.
export default function BoughSnow({ painting, side, sheet, floor = Infinity, id }) {
  const heightScale = sheet.neck === 0 ? 1 : Math.min(1, Math.max(.73, .86 * sheet.width / sheet.height))
  const hem = Math.min(284, (floor - 2) * 306 / sheet.height)
  return <g pointerEvents="none" transform={`translate(0 ${hem - 284 * heightScale}) scale(1 ${heightScale})`}>
    <defs>
      <linearGradient id={id + '-snow-face'} x1="0" x2="1000" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop stopColor="#a5b9d7"/>
        <stop offset=".56" stopColor="#c2d2e5"/>
        <stop offset="1" stopColor="#d3dfeb"/>
      </linearGradient>
    </defs>
    {side && <g className="side-bough-snow"><SnowPaint painting={side} id={id}/></g>}
    <g className="bough-snow"><SnowPaint painting={painting} id={id}/></g>
  </g>
}
